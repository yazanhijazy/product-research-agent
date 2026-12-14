import { test, after } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createLogger, createServer } from "vite";

const logger = createLogger();
const reportError = logger.error.bind(logger);
const viteErrors = [];
logger.error = (message, options) => {
  viteErrors.push(message);
  reportError(message, options);
};
const vite = await createServer({
  customLogger: logger,
  cacheDir: "node_modules/.vite-dashboard-test",
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
after(async () => {
  try {
    // SSR can finish before the client dependency scan on a cold cache.
    await Promise.all(Object.values(vite.environments).map(async (env) => {
      await env.depsOptimizer?.scanProcessing;
      await env.waitForRequestsIdle();
    }));
  } finally {
    await vite.close();
  }
  // Vite can log a scan error without rejecting the scan promise.
  assert.deepEqual(viteErrors, [], "Vite reported errors during the test run");
});
const { App } = await vite.ssrLoadModule("/src/main.jsx");
const result = {
  id: 17, query: "laptop 900 USD", status: "ok", message: "First match A",
  request: { specifications: { ram_gb: 8 } },
  plan: ["seeded_catalog_search", "price_comparison"],
  trace: [{step: 1, tool: "price_comparison", status: "ok", count: 3}],
  products: [550, 700, 850].map((price, i) => ({
    id: i, name: "TestBook " + i, price, currency: "USD", rank: i+1,
    source: "Synthetic", source_url: "urn:seed:" + i, ranking_reason: "By price",
    specifications: {ram_gb: 8, storage_gb: 256}, availability: "simulated",
  })),
};
function render(initialResult, initialLimit = "") {
  return renderToStaticMarkup(React.createElement(App, {
    initialResult, initialLimit, initialHistory: [{id: 17, query: "Saved query"}],
  }));
}

test("comparison, evidence, trace, history and both exports", () => {
  const html = render(result);
  for (const text of ["Saved query", "Server plan", "price_comparison", "RAM ≥ 8 GB", "Storage 256 GB",
      "17/export?format=csv", "17/export?format=json", "Source update · Unknown"]) {
    assert.ok(html.includes(text), text);
  }
  assert.equal(html.match(/urn:seed:/g).length, 3);
  assert.equal(html.match(/By price/g).length, 3);
});

test("display limit is inclusive and preserves the recommendation", () => {
  const html = render(result, "700");
  assert.match(html, /TestBook 1/);
  assert.doesNotMatch(html, /TestBook 2/);
  assert.match(render(result, "100"), /No products within/);
  assert.match(html, /First match A/);
  assert.equal(result.products.length, 3);
});

test("clarification without model or products renders safely", () => {
  const html = render({status:"clarification", message:"<example>", products:[], trace:[]});
  assert.match(html, /More details needed/);
  assert.match(html, /&lt;example&gt;/);
  assert.doesNotMatch(html, /<table/);
});

