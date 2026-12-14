import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function api(path, options) {
  const response = await fetch(API + path, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Invalid request"
    );
  }

  return data;
}

function specLabel(key, value, filter = false) {
  const name = {ram_gb: "RAM", storage_gb: "Storage", brand: "Brand"}[key] || key;
  const gb = key.endsWith("_gb");
  return [name, filter && gb ? "≥" : "", value, gb ? "GB" : ""].filter(Boolean).join(" ");
}

export function App({ initialResult = null, initialHistory = [], initialLimit = "" }) {
  const [query, setQuery] = useState(
    "لابتوب بميزانية 900 دولار"
  );
  const [result, setResult] = useState(initialResult);
  const [history, setHistory] = useState(initialHistory);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [priceLimit, setPriceLimit] = useState(initialLimit);

  async function refreshHistory() {
    const searches = await api("/api/history");
    setHistory(searches);
  }

  useEffect(() => {
    refreshHistory().catch(() => {
      setError(
        "Backend unavailable. Start FastAPI on port 8000."
      );
    });
  }, []);

  async function search(event) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setResult(null);
    setPriceLimit("");

    try {
      const data = await api("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      setResult(data);
      await refreshHistory();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function openSearch(id) {
    setError("");
    setPriceLimit("");

    try {
      const data = await api(`/api/search/${id}`);
      setResult(data);
    } catch (error) {
      setError(error.message);
    }
  }

  const products = (result?.products || []).filter(
    (product) =>
      !priceLimit || product.price <= Number(priceLimit)
  );

  return (
    <main>
      <header>
        <span>GRIDS APPS · TRAINING PROJECT 01</span>
        <h1>Product Research Agent</h1>
        <p>Search, compare, and inspect every step.</p>
      </header>

      <aside className="notice">
        Product data is synthetic.
        No real prices or stock are claimed.
        Supports USD budgets for laptops, phones, and headphones.
        Try “phone brand Apple under 900 USD” or “لابتوب رام 16 جيجا وتخزين 512 جيجا بميزانية 900 دولار”.
        RAM and storage are minimums. Unknown values cannot match.
      </aside>

      <form onSubmit={search}>
        <label htmlFor="query">
          What are you looking for? / شو بتدور عليه؟
        </label>

        <textarea
          id="query"
          dir="auto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={1000}
          required
          disabled={busy}
        />

        <button disabled={busy}>
          {busy ? "Searching…" : "Research products"}
        </button>

        {busy && (
          <p className="muted" role="status">
            Processing your request. A local model may take
            longer on the first search.
          </p>
        )}
      </form>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {result && (
        <section aria-live="polite">
          <h2>
            {result.status === "clarification"
              ? "More details needed"
              : "Search result"}
          </h2>

          <p dir="auto">{result.message}</p>

          {result.request && <p dir="auto">{result.query}</p>}
          {result.plan && <p>Server plan · {result.plan.join(" → ")}</p>}
          {result.request && !Array.isArray(result.request.specifications) &&
            Object.entries(result.request.specifications || {}).map(([key, value]) =>
              <span key={key}> {specLabel(key, value, true)} </span>)}
          {result.model && (
            <p className="muted">
              Inference:{" "}
              {result.model.actual_ai
                ? result.model.provider
                : "Demo · no AI call"}
              {" · "}
              {result.model.model}
              {result.model.prompt_version && " · " + result.model.prompt_version}
              {result.model.usage && (
                <span> · Tokens in/out {result.model.usage.input_tokens ?? "?"}/{result.model.usage.output_tokens ?? "?"}</span>
              )}
              {result.model.latency_ms != null &&
                ` · ${result.model.latency_ms} ms`}
            </p>
          )}

          {result.warnings?.map((warning, index) => (
            <p key={index} className="notice">
              {warning}
            </p>
          ))}

          {result.products.length > 0 && (
            <>
              <label>
                Display price limit{" "}
                <input
                  type="number"
                  min="0"
                  value={priceLimit}
                  onChange={(event) =>
                    setPriceLimit(event.target.value)
                  }
                  placeholder="USD"
                />
              </label>

              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Rank",
                        "Product",
                        "Price",
                        "Specifications",
                        "Availability",
                        "Source",
                      ].map((heading) => (
                        <th key={heading}>{heading}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.rank}</td>

                        <td>
                          {product.name}
                          <small>
                            {product.ranking_reason}
                          </small>
                        </td>

                        <td>
                          {product.price} {product.currency}
                        </td>

                        <td>{Object.keys(product.specifications || {}).length ? Object.entries(product.specifications).map(([key, value]) =>
                          <div key={key}>{specLabel(key, value)}</div>) : "Unknown"}</td>
                        <td>{product.availability}</td>

                        <td>
                          {product.source_url.startsWith(
                            "https://dummyjson.com/"
                          ) ? (
                            <a
                              href={product.source_url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {product.source}
                            </a>
                          ) : (
                            <span>
                              {product.source}
                              <small>
                                {product.source_url}
                              </small>
                            </span>
                          )}

                          <small>
                            Retrieved · {product.retrieved_at || "Unknown"}
                            <br />Source update · {typeof product.updated_at === "string"
                              ? product.updated_at.trim() || "Unknown"
                              : product.updated_at == null ? "Unknown" : "Invalid"}
                            {product.source_time_status && <strong style={{display: "block"}}>
                              {{
                                stale: "Stale at retrieval",
                                future: "Later than retrieval",
                                invalid: "Invalid update timestamp",
                                invalid_retrieval: "Invalid retrieval timestamp",
                                within_limit: "Within age limit at retrieval",
                              }[product.source_time_status]}
                            </strong>}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {products.length === 0 && (
                <p>
                  No products within the display price limit.
                </p>
              )}
            </>
          )}

          <h3>Execution trace</h3>

          <ol>
            {result.trace.map((step) => (
              <li key={step.step}>
                {step.tool} — {step.status}
                {step.count != null && ` (${step.count})`}
              </li>
            ))}
          </ol>

          {result.id != null && (
            <>
              <a
                href={`${API}/api/search/${result.id}/export?format=json`}
                target="_blank"
                rel="noreferrer"
              >
                Export JSON
              </a>
              {" · "}
              <a
                href={`${API}/api/search/${result.id}/export?format=csv`}
              >
                Export CSV
              </a>
            </>
          )}
        </section>
      )}

      <section>
        <h2>Search history</h2>

        {history.length === 0 ? (
          <p>No searches yet.</p>
        ) : (
          history.map((item) => (
            <button
              type="button"
              className="history"
              key={item.id}
              disabled={busy}
              onClick={() => openSearch(item.id)}
            >
              <span dir="auto">{item.query}</span>
              <small>
                {item.status} · {item.created_at}
              </small>
            </button>
          ))
        )}
      </section>

      <footer>
        Single-user local build. Keep the server on localhost.
      </footer>
    </main>
  );
}

if (!import.meta.env.SSR) {
  createRoot(document.getElementById("root")).render(<App />);
}



