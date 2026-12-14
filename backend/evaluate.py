"""Repeatable end-to-end checks against the version 2 synthetic seed."""
import argparse
import os
import tempfile
from pathlib import Path

from app.core import research

# Expected IDs are ordered by price. First ID is the expected recommendation.
CASES = [
    ("laptop under 900 USD", "ok", ["laptop-0", "laptop-1", "laptop-2"]),
    ("هاتف ٣٢٠ دولار", "ok", ["phone-0", "phone-1"]),
    ("headphones under 65 USD", "ok", ["headphones-0", "headphones-1"]),
    ("لابتوب بميزانية 700 دولار", "ok", ["laptop-0", "laptop-1"]),
    ("phone 180 USD local only", "ok", ["phone-0"]),
    ("سماعات 20 دولار", "no_match", []),
    ("laptop RAM 16 GB storage 512 GB under 900 USD", "ok", ["laptop-1", "laptop-2"]),
    ("هاتف رام 6 جيجا وتخزين 128 جيجا بميزانية 500 دولار", "ok", ["phone-1", "phone-2"]),
    ("phone under USD", "clarification", []),
    ("لابتوب 500 أو 900 دولار", "clarification", []),
]


NATURAL = [
    ("بدي لابتوب للدراسة بميزانية 900 دولار", "ok", ["laptop-0", "laptop-1", "laptop-2"]),
    ("I commute to campus and need a laptop with 16 GB RAM and 512 GB storage for under $900.", "ok", ["laptop-1", "laptop-2"]),
    ("ممكن ترشحلي هاتف للشغل فيه رام 6 جيجا وتخزين 128 جيجا بميزانية 500 دولار؟", "ok", ["phone-1", "phone-2"]),
    ("Which headphones would you suggest for commuting on a budget of 65 dollars?", "ok", ["headphones-0", "headphones-1"]),
]


EXPECTED_FILTERS = {
    7: {"ram_gb": 16, "storage_gb": 512},
    8: {"ram_gb": 6, "storage_gb": 128},
    12: {"ram_gb": 16, "storage_gb": 512},
    13: {"ram_gb": 6, "storage_gb": 128},
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["demo", "ollama"])
    mode = parser.parse_args().mode
    cases = CASES + (NATURAL if mode == "ollama" else [])
    positives = sum(bool(ids) for _, _, ids in cases)
    passed = top = calls = retrieved = tokens_in = tokens_out = elapsed = 0
    searches = sum(status != 'clarification' for _, status, _ in cases)
    with tempfile.TemporaryDirectory() as folder:
        os.environ.update(AI_MODE=mode, DATABASE_PATH=str(Path(folder)/"eval.db"),
                          EXTERNAL_CATALOG_ENABLED="false")
        for i, (query, status, expected) in enumerate(cases, 1):
            try:
                data = research(query)
            except Exception as error:
                print(i, type(error).__name__, flush=True)
                continue
            ids = [p["id"] for p in data["products"]]
            ok = data["status"] == status and ids == expected
            retrieved += ok and status != "clarification"
            relevant = data.get("recommendation") == (expected[0] if expected else None)
            top += bool(expected and relevant)
            model = data.get("model", {})
            actual = bool(model.get("actual_ai"))
            calls += actual
            fields = data.get("request", {}).get("specifications", {})
            passed += (ok and relevant and actual == (mode == "ollama")
                       and fields == EXPECTED_FILTERS.get(i, {}))
            tokens_in += model.get("usage", {}).get("input_tokens") or 0
            tokens_out += model.get("usage", {}).get("output_tokens") or 0
            elapsed += model.get("latency_ms", 0)
            print(i, data["status"], ids, ok, data.get("request", {}).get("specifications"), flush=True)
    print(f"{mode} passed {passed}/{len(cases)}, retrieval {retrieved}/{searches}, "
          f"top {top}/{positives}, AI calls recorded {calls}, "
          f"reported tokens in/out {tokens_in}/{tokens_out}, total inference {elapsed} ms")
    return int(passed != len(cases) or top != positives)


if __name__ == "__main__":
    raise SystemExit(main())



