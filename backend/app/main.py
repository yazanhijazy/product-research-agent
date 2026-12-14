from ipaddress import ip_address
from starlette.middleware.trustedhost import TrustedHostMiddleware
import json
import sqlite3
import httpx
import csv
import io
import logging
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, ConfigDict, Field

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

from .core import get_search, history, research

app = FastAPI(
    title="Product Research Agent",
    version="1.0.0",
)

UI_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")
app.add_middleware(
    CORSMiddleware, allow_origins=UI_ORIGINS,
    allow_methods=["GET", "POST"], allow_headers=["Content-Type"],
)


@app.middleware("http")
async def local_access(request, call_next):
    # This is a single-user service. Do not rely on browser CORS for access control.
    try:
        local = request.client and ip_address(request.client.host).is_loopback
    except ValueError:
        local = False
    origin = request.headers.get("origin")
    if not local or (origin is not None and origin not in (*UI_ORIGINS, str(request.base_url).rstrip("/"))):
        return JSONResponse(status_code=403, content={"detail": "Local access only."})
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])


@app.exception_handler(sqlite3.Error)
async def storage_error(request, exc):
    return JSONResponse(status_code=503, content={"detail": "Local history database unavailable."})


class SearchInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    query: str = Field(min_length=3, max_length=1000)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "milestone": 1,
        "scope": "local development only",
    }


@app.post("/api/search")
def search(body: SearchInput):
    try:
        return research(body.query)

    except sqlite3.Error:
        raise
    except httpx.TimeoutException:
        raise HTTPException(504, "Local model timed out. Retry after checking Ollama.") from None
    except (ValueError, KeyError, TypeError, OSError):
        raise HTTPException(502, "Invalid model response or unreadable local catalog.") from None
    except Exception:
        logging.getLogger(__name__).warning(
            "Search failed; credentials and prompt not logged."
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Search failed. Check that Ollama is running, "
                "the model is downloaded, and AI_MODE is configured. "
                "No results were fabricated."
            ),
        )


@app.get("/api/history")
def searches():
    return history()


@app.get("/api/search/{id}")
def detail(id: int):
    data = get_search(id)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Search not found",
        )

    return {**data, "id": id}


@app.get("/api/search/{id}/export")
def export(id: int, format: str = "json"):
    data = detail(id)

    if format == "json":
        return data

    if format != "csv":
        raise HTTPException(
            status_code=422,
            detail="Use json or csv",
        )

    output = io.StringIO()

    columns = [
        "rank",
        "name",
        "price",
        "currency",
        "specifications",
        "availability",
        "source",
        "source_url",
        "retrieved_at",
        "updated_at",
        "source_time_status",
    ]

    writer = csv.DictWriter(
        output,
        fieldnames=columns,
        extrasaction="ignore",
    )

    writer.writeheader()

    for product in data["products"]:
        safe_product = {}

        for key, value in product.items():
            if (
                isinstance(value, str)
                and value.lstrip().startswith(("=", "+", "-", "@"))
            ):
                value = "'" + value

            safe_product[key] = value

        safe_product["specifications"] = json.dumps(product.get("specifications", {}), ensure_ascii=False)
        writer.writerow(safe_product)

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition": (
                f'attachment; filename="search-{id}.csv"'
            )
        },
    )
