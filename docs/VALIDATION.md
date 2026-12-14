# Validation · 2026-12-14

Windows, Python 3.13.6, Node 24.22.1. Before the v3 revision, backend pytest passed 50 tests with one Starlette/httpx TestClient deprecation warning. Vite 6.4.6 production build succeeded. Visual QA remains open. The embedded browser was unavailable and Windows automation stopped before it could verify the Edge URL. No screenshot or browser interaction was verified.

## Current run · ollama-intent-v3 · 2026-12-14

- Backend pytest 73 passed, one Starlette TestClient/httpx deprecation warning. React server-render tests 3 passed. Vite 6.4.6 build passed. No new browser walkthrough.
- Demo 10/10 with no inference. Real qwen3:1.7b via Ollama 14/14, including cases 1–10 listed below and four new cases. The expected statuses and ordered IDs for 1–10 stayed unchanged. In v3 **all 14** reached the model, including the two clarifications. Ordered retrieval matched 12/12 searches and cheapest eligible recommendation matched 11/11 positive searches. The evaluator also checks the extracted specification dictionary, inference flag and recommendation absence on empty results.
- The final run reported 3,470 input and 466 output tokens, 44,066 ms total inference. No metered inference fees. No estimate for electricity. Temporary SQLite, external API disabled. An independent model extraction of "phone brand Apple under 2000 USD" returned brand apple. The older live DummyJSON test below was not repeated for v3.
- During development two earlier prompt variants scored 11/14 and 7/14. Unrequested defaults and changing 900 to 899 were rejected. The final numeric schema constrains generation to input literals. These repeated cases measure regressions on a development set, not unseen-query performance.

| # | Additional Ollama input | Extracted filters | Observed ordered IDs |
|---|---|---|---|
|11|بدي لابتوب للدراسة بميزانية 900 دولار|none|laptop-0, laptop-1, laptop-2|
|12|I commute to campus and need a laptop with 16 GB RAM and 512 GB storage for under $900.|16 GB RAM, 512 GB storage|laptop-1, laptop-2|
|13|ممكن ترشحلي هاتف للشغل فيه رام 6 جيجا وتخزين 128 جيجا بميزانية 500 دولار؟|6 GB RAM, 128 GB storage|phone-1, phone-2|
|14|Which headphones would you suggest for commuting on a budget of 65 dollars?|none|headphones-0, headphones-1|

test_full_message_model_extraction fails if the demo parser is called or the original text is altered. test_model_cannot_invent_or_skip_evidence and test_strict_specs_schema cover simulated invalid output. test_server_policy_overrides_scope covers local-only restrictions. Tool planning is server-side and conditional. The model supplies structured intent only. Category contradiction checks use known terms and cannot prove arbitrary paraphrases or detect every unsupported feature. Purpose terms are context, not a suitability score.

## Original ten cases · historical v2 baseline

Run backend/evaluate.py from backend with demo or ollama. Both modes used fresh temporary SQLite and disabled external retrieval. Expected ordered IDs are defined in CASES. The table shows the observed results in both final runs. The first ID was also the expected and observed recommendation in each positive case.

| # | Request | Observed status | Ranked IDs |
|---|---|---|---|
|1|laptop under 900 USD|ok|laptop-0, laptop-1, laptop-2|
|2|هاتف ٣٢٠ دولار|ok|phone-0, phone-1|
|3|headphones under 65 USD|ok|headphones-0, headphones-1|
|4|لابتوب بميزانية 700 دولار|ok|laptop-0, laptop-1|
|5|phone 180 USD local only|ok|phone-0|
|6|سماعات 20 دولار|no_match|—|
|7|laptop RAM 16 GB storage 512 GB under 900 USD|ok|laptop-1, laptop-2|
|8|هاتف رام 6 جيجا وتخزين 128 جيجا بميزانية 500 دولار|ok|phone-1, phone-2|
|9|phone under USD|clarification|—|
|10|لابتوب 500 أو 900 دولار|clarification|—|

- Both modes achieved 10/10 exact status and ordered-list matches. Retrieval alone matched 8/8 searches, including one empty list. Two inputs stopped before retrieval. The Ollama run used qwen3:1.7b on cases 1–8. Demo used no inference.
- Recommendation relevance under the lowest eligible price rule was 7/7 by recommendation ID. This metric excludes empty results and clarifications. No human quality rating was collected.
- Earlier version 1 development runs scored 3/10 then 8/10 before constraining source scope and separating GB filters from model input. These are regression cases used during development, so the final scores do not estimate generalization.
- Cases 7 and 8 now use the version 2 seed. Both ran through local Ollama and the actual research pipeline. Case 7 selected StudyBook B (16/512 GB, USD 700) ahead of StudyBook C (32/1024 GB, USD 850). Case 8 selected Demo Phone B (6/128 GB, USD 320) ahead of Demo Phone C (8/256 GB, USD 480). The old empty-result expectations failed after adding data and were updated against the new catalog. The missing-field test still explicitly supplies an empty record.

## Separate live check

With local Ollama and DummyJSON enabled, “phone brand Apple under 2000 USD” yielded 3 seed records and 16 external records. Four passed the filter and comparison. The recommendation was dummy-121. This was a live API call against synthetic data. Prices and availability are unverified. External failures, malformed records, conflicts and timeouts were tested with simulated inputs.


## Specification provenance and remaining work

Assignment page 3 permits a seeded second source and a three-product comparison from seeded or live data. The previous empty fields and brand-only evidence were insufficient to demonstrate positive RAM/storage matching. [Seed version 2](../backend/app/catalog.json) defines original fictional configurations for this project. No vendor data was copied. Values are integer GB, tested as inclusive minimums. Each urn:seed: identifier maps to its catalog ID. Existing simulated prices and availability were unchanged.

| Seed ID | RAM GB | Storage GB |
|---|---:|---:|
| laptop-0 | 8 | 256 |
| laptop-1 | 16 | 512 |
| laptop-2 | 32 | 1024 |
| phone-0 | 4 | 64 |
| phone-1 | 6 | 128 |
| phone-2 | 8 | 256 |

Headphones retain unknown capacities. No values are transferred to DummyJSON records. Case 1 compares three products. The combined filters in cases 7 and 8 each return two. The separate API check was repeated using version 2. The external API requirement is independent of the seed. Confirm authorization and acceptance of DummyJSON with the reviewer. Real retailer specifications and inventory are unverified. Desktop/mobile visual checks, Git history, demo video and live review remain open.

## Source time check · 2026-12-14

At the earlier timestamp checkpoint, 42 pytest tests passed with one Starlette/httpx deprecation warning. Vite production build passed. A live DummyJSON phone search fetched 16 records at 2026-12-14T13:54:33Z. Source updates ranged from 2025-07-17 to 2026-08-16 UTC. All 16 exceeded the existing 90-day threshold and produced one grouped warning before filtering. This measures source record age, not price or inventory accuracy.

Tests cover absent and blank updates, invalid types and dates, absent time zones, equivalent UTC offsets, exactly 90 days, one second over the limit, future dates, missing retrieval time, grouped warnings, saved snapshots and CSV. The UI build was checked without a browser walkthrough.


## Earlier Project 01 audit run · v2 · 2026-12-14

| Check | Actual result |
|---|---|
| Backend pytest | 50 passed in 2.11 s. One Starlette TestClient/httpx deprecation warning. |
| npm test | 3 React server-render tests passed. Evidence, filters, history, exports and clarification markup. No click or layout coverage. |
| npm run build | Vite 6.4.6 succeeded, 23 modules transformed. |
| evaluate.py demo | 10/10, 8/8 retrieval, 7/7 first choice, zero model calls. |
| evaluate.py ollama | 10/10, 8/8 retrieval, 7/7 first choice. Eight recorded calls, 1,068 input and 230 output tokens, 23,202 ms summed model latency. |
| Separate live integration | FastAPI TestClient with approved local UI origin, real local model and live DummyJSON. HTTP 200 for search and history. 3 local + 16 external, 4 matches, dummy-121 first. 134 input and 28 output tokens, 2,357 ms model latency. |

Provider ollama-local, qwen3:1.7b, prompt ollama-plan-v2. No metered inference API used. Electricity and hardware costs were not measured, so estimated_cost is null. Times describe these runs only. TestClient uses the in-process ASGI app, without a browser. The user previously reported a working search UI. Independent visual review remains pending. Tests use temporary SQLite files. The model evaluator checks the expected inference mode as well as the recommendation and ordered IDs.

## Earlier demo rehearsal · v2

With Ollama and the external option enabled in a temporary database, the four non-live-source inputs from DEMO.md returned laptop-0/1/2, then laptop-1/2, then clarification, then no_match, in order. Local-only plans skipped the external call. The focused seven-case pytest command in the script passed. This was a backend rehearsal, not a recorded video.



## Vite test shutdown check · 2026-12-14

The dashboard test uses a separate Vite cache and waits for active dependency scans and idle requests before closing the server. Vite errors remain visible and fail the run even if the three rendering assertions pass. The original intermittent message did not appear in the initial local baseline. The first isolated cold-cache attempt failed with an esbuild directory access denial. Outside the sandbox, three consecutive npm test runs passed 3/3 each with zero skips and no scan or shutdown errors. npm run build completed with Vite 6.4.6, 23 modules and exit code 0.
