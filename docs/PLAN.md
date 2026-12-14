# Project 01 implementation and limits

```mermaid
flowchart LR
 UI[React] --> API[FastAPI]
 API -->|ollama| Model[Full query to local model]
 API -->|demo| Demo[Rule parser only]
 Model --> Guard[Validate JSON and evidence]
 Guard -->|ambiguous| Ask[Clarification]
 Demo -->|ambiguous| Ask
 Demo -->|valid| Plan[Conditional server plan]
 Guard -->|valid| Plan
 Plan --> Seed[Seed search]
 Seed -->|allowed| External[DummyJSON]
 Seed --> Merge[Normalize and reconcile]
 External --> Merge
 Merge --> Filter[Apply requested filters]
 Filter --> Rank[Compare and recommend]
 Rank --> DB[(SQLite)]
 Ask --> DB
 DB --> UI
```

## Execution contract

- POST /api/search accepts a JSON object with a single query string of 3–1000 characters. GET /api/history returns the latest 100 summaries. GET /api/search/{id} reads a saved snapshot. GET /api/search/{id}/export?format=json or format=csv exports it. CSV covers ranked products. JSON includes trace and evidence. GET /api/health reports process health only.
- One extraction stage. Ollama receives the full user message including specifications. The schema limits candidate numbers to literals in the input without assigning their meaning. Without a GB unit the capacity fields cannot be populated. The model selects category, USD budget, specifications, scope and clarification. Pydantic checks types and unknown keys. Evidence checks reject missing or conflicting amounts, unsupported currency, invented fields and explicit category conflicts. Local-only restrictions can narrow scope. Only demo mode calls parse_demo. Ambiguity stops execution. No arbitrary tool names or URLs from model output. The Project 01 brief (pp. 3–4) requires planning and at least two distinct tools, without specifying that the language model must author tool calls. build_server_plan is a deterministic conditional server planner (server-rules-v1). It generates the ordered plan before execution. The model neither writes the plan nor replans. Confirm with the reviewer if their interpretation requires model-generated planning.
- At most four distinct calls after extraction. Seed search is required. External search requires both configuration and request scope. Filter only when specifications exist. Always compare last. A skipped trace entry does not execute a tool. Local model has one attempt, 3 s connect and 120 s HTTP timeout, 512 output tokens. DummyJSON has two attempts total, 5 s HTTP timeout per attempt, 30 records, fixed endpoint and no redirects. These are HTTP operation limits, not a global deadline.
- Same normalized name is a heuristic for identity. Collapse identical records and exclude conflicting price, currency, availability or fields. Missing source dates display as unknown. Updates over 90 days old or in the future trigger a warning and remain eligible in this synthetic demo. Retrieval time does not prove freshness. Only simulated available matches within budget rank by price then name. Rank one determines the saved recommendation.
- SQLite stores JSON snapshots including query, validated request, source outputs, selected IDs, ranked records, recommendation ID, warnings, model metadata and trace. Historical records are read without migration. Local inference reports available token counts and elapsed time. No provider fee or electricity estimate is calculated.
- External failure leaves a warning and local results. Invalid model or catalog data can return 502, model timeout 504, service or storage failure 503. Failed inference never switches to demo. The API requires a loopback peer and a trusted Host (localhost or 127.0.0.1). Browser origins must match the API origin or the two documented UI origins at port 5173. Responses disable caching. Other local processes can still access history. No account authentication or automatic retention policy. Use localhost and synthetic prompts only.

## Remaining submission work

Confirm management accepts the synthetic external dataset and local model. Version 2 provides documented fictional capacities. Real retailer data would require a separate approved source. Review more unseen wording and human recommendation relevance. Verify browser interactions and responsiveness. Add per-user authentication before any shared use. Keep meaningful Git history and weekly progress reports, prepare repository links, a 3–5 minute video and live walkthrough. Projects 02 and 03 are separate assignments.



