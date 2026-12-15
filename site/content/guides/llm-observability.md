---
title: LLM observability
description: GenAI spans, cost and tokens, dashboard views, MCP search tools, and how calls link to traces.
section: guides
order: 120
---

LLM observability is built on **OpenTelemetry spans** that follow GenAI semantic conventions. Any stack that exports those attributes through your existing OTLP pipeline (or the official SDKs where they emit GenAI spans) lands in Talaria without a separate LLM SDK. At ingest, provider-specific attribute spellings are normalised into one schema; each qualifying span also gets a **cost in USD** from the `llm_model_price` table at span time.

Materialised storage **`llm_calls`** (and the hourly rollup **`llm_calls_1h`**) powers the dashboard and APIs. Optional **prompt capture** is off by default per project; when enabled, text lives in **`llm_content`** with a short TTL and the same redaction rules as logs, and is never included in MCP tool payloads unless you opt in for Talaria AI.

## Traces and spans

Every indexed LLM call has a **`traceId`** and **`spanId`**. The call is the GenAI span; parent and sibling spans in the same trace explain routing, tool use, and database work.

Open the waterfall from call detail in the dashboard, or pass those ids to MCP **`get_trace`**. For investigation across signals, use MCP **`query`** on the `spans` signal with `trace_id` filters (see [Query language](/guides/query-language/)).

## Dashboard routes

Open **Insights → AI** in the [dashboard](https://one.newtalaria.com) (`one.newtalaria.com`). Paths are under your org slug and respect the project selector in the URL where shown:

| Area | Route |
| --- | --- |
| Overview (cost, tokens, calls, latency) | `/o/{org}/insights/ai` |
| Call detail | `/o/{org}/insights/ai/calls/{callId}` |
| Conversation timeline | `/o/{org}/insights/ai/conversations/{conversationId}` |

The overview breaks down spend and volume by model, provider, service, and agent. The calls explorer filters and sorts; conversation view groups turns that share a **`conversationId`**.

Turn on prompt and completion capture under **Project settings** when you need text in the UI (still subject to redaction and TTL).

## Cost and token fields

Dashboard and Serverpod responses use the same summary shape. MCP tools expose a subset (metadata only — no message bodies).

| Field | Meaning |
| --- | --- |
| `inputTokens` / `outputTokens` | Usage on the request and response |
| `cachedTokens` | Prompt cache hits when the provider reports them |
| `costUsdMicros` | Estimated USD spend in **microdollars** (divide by `1_000_000` for dollars) |
| `durationMs` | End-to-end latency for the call |
| `ttftMs` | Time to first token when streamed |
| `provider`, `requestModel`, `responseModel` | Vendor and model ids |
| `operation` | GenAI operation name (for example `chat`) |
| `serviceName`, `serviceVersion`, `environment` | Service identity on the envelope |
| `agentName`, `toolName` | Agent or tool attribution when present |
| `conversationId` | Groups multi-turn runs |
| `finishReason`, `errorType` | Outcome and error classification |
| `callId` | Stable id for the row (encoded trace + span) |

## MCP

After [MCP and agents](/agents/mcp/) is connected, the **LLM** toolset includes:

### `search_llm_calls`

Lists LLM calls in a time window (**metadata only**). Default lookback is seven days when `from` / `to` are omitted; **`limit`** is capped at 50. Filter with `provider`, `model`, `operation`, `serviceName`, `agentName`, `toolName`, `conversationId`, `hasError`, `environment`, and free-text `q`. Sort with `sort` (`time`, `cost`, `duration`, `tokens`) and `direction` (`asc` / `desc`). Page with `cursor` / `nextCursor`.

Each entry in **`calls`** includes the token and cost fields above plus **`dashboardUrl`** pointing at call detail. Payloads never include prompt or completion text.

### `get_llm_conversation`

Loads one **`conversationId`**: turn count, token and cost totals, and a **`turns`** array with per-turn metadata (again no message content). Includes **`dashboardUrl`** for the conversation page.

### `llm_cost_summary`

Aggregates spend for the window: **`totals`** (`spendUsdMicros`, `callCount`, `inputTokens`, `outputTokens`), top **`byModel`** and **`byService`** buckets (controlled by **`topN`**, max 20), plus an overview **`dashboardUrl`**.

Parameters and scopes: [MCP tools](/reference/mcp-tools/#llm).

When you report results to a human, include **`dashboardUrl`** from tool output so they can open the same view in the browser.

## Query and SQL

For custom charts or agent discovery beyond the LLM tools, use read-only SQL on **`llm_calls`** (and **`llm_content`** only when capture is on) through `POST /api/v1/query/sql` or MCP **`query`** with `{ "sql": "…", "params": { … } }`. Org and project scope are applied server-side. See [Query language](/guides/query-language/) for guards, envelopes, and examples.

## Related

- [Collectors / OTLP](/guides/collectors/otlp/) — export GenAI spans from frameworks that speak OpenTelemetry
- [Query language](/guides/query-language/) — `llm_calls` in read-only SQL
- [MCP tools](/reference/mcp-tools/) — LLM toolset parameters
- [Organisation REST API](/reference/openapi/) — LLM list routes where exposed for API keys