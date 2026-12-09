---
title: Query language
description: Search grammar, QuerySpec, read-only SQL, and agent recipes for events, logs, traces, and metrics.
section: guides
order: 135
---

Search grammar and read-only SQL power structured queries on organisation-scoped reads. Use them from the REST API, the dashboard explorer, or MCP `query` and `describe_fields`.

## Surfaces

| Surface | Endpoint or tool | Body |
| --- | --- | --- |
| Structured QuerySpec | `POST /api/v1/query` | QuerySpec JSON (`signal`, `time`, optional `filter` / `search`, aggregations, …) |
| Compile only | `POST /api/v1/query/explain` | Same QuerySpec; returns compiled SQL without executing |
| Read-only SQL | `POST /api/v1/query/sql` | `{ "sql": "…", "params"?: { … } }` |
| Field catalogue | `GET /api/v1/query/fields?signal=…` | No body; same information as MCP `describe_fields` |
| MCP | `query`, `describe_fields` | Search sugar, full `spec`, or `sql` + `params` (scope from the MCP token) |

All of these require a bearer with read scope: an organisation API token (`tal_org_…`) or a dashboard session JWT. The server applies org and project scope; you do not pass tenant ids in SQL.

Query runs share the same auth, rate limit (60 requests per minute per token), and daily query metering as other org API reads. Limits on included usage are on [pricing](https://www.newtalaria.com/pricing).

## QuerySpec signals

`signal` is one of `spans`, `events`, `logs`, `metric_points`, `analytics_events`, `uptime_results`, or `errors`. `time` is absolute `from` / `to` (ISO-8601) or `relative` lookback (for example `1h`, `24h`, `7d`) with a required `step` when time is relative. See the [Organisation REST API](/reference/openapi/) schemas for `filter`, `group_by`, `aggregations`, `order`, `limit` (default 100, max 1000), and `cursor`.

## Search grammar

Optional QuerySpec key `search` is parsed into a filter tree. If both `search` and `filter` are set, they are **AND**ed.

| Form | Meaning |
| --- | --- |
| `field:value` | Equality on an allow-listed column |
| `field:>=n`, `>`, `<`, `<=`, `!=` | Comparisons after the colon |
| `-field:value` / `NOT term` | Negation |
| `AND` / `OR` / `NOT` | Boolean ops (case-insensitive); precedence `NOT` > `AND` > `OR` |
| `(…)` | Grouping |
| `field:(a OR b)` | Same field, multiple values |
| `"quoted phrase"` / bare words | Free-text on the signal text column |
| `*` in values | Wildcard → `LIKE` (`%`); `%` / `_` / `\` in literals are escaped |
| `attr.key` / `@key` | Attribute map fields |

Free-text resolves per signal: **logs** → `body`, **events** / **errors** → `message`, **spans** → `name`, **analytics_events** → `event_name`. Unsupported signals reject at parse. Unknown field names fail against the compiler allow-list (never raw SQL). Bounds: max length 1024, nesting depth 8, term count 64.

Wildcards use `LIKE` only; substring match elsewhere stays on the `contains` operator (`positionCaseInsensitive`). Values stay parameter-bound.

### REST example

```http
POST /api/v1/query HTTP/1.1
Authorization: Bearer tal_org_…
Content-Type: application/json

{
  "signal": "logs",
  "time": { "relative": "1h", "step": "1m" },
  "search": "error AND service_name:api",
  "limit": 50
}
```

## Read-only SQL

The guard accepts exactly one `SELECT` or `WITH … SELECT` over envelope occurrence tables that include `org_id`:

`spans`, `events`, `logs`, `analytics_events`, `uptime_probe_result`, `llm_calls`, `llm_content`, `metric_series` (optionally `talaria.`-qualified).

`metric_series` has `org_id` / `project_id` for tenant filters — use it to list or search metric names (`GROUP BY metric_name`); time bounds should use `hour`. Point and histogram reads stay on the `metric_points` QuerySpec signal or documented rollups, not raw `metric_points` SQL.

The guard **rewrites nothing**. The server applies ClickHouse `additional_table_filters` for `org_id` / `project_id`, runs on the read-only user (`talaria_read`, `readonly=2`), and meters like structured `POST /api/v1/query`.

Named ClickHouse-style params (`{name:Type}`) are passed through after name and type allow-list checks.

Rejected SQL returns stable `ValidationFailure.errorCode` values (for example `sql_not_select`, `sql_unknown_table`, `sql_forbidden_statement`) as RFC 9457 problem `code` on 400.

## Agent recipes

MCP `query` is the discovery entry for events, logs, traces, and metric series. Call `describe_fields` with one `signal` before unfamiliar columns. List rows are slim — use `get_event`, `get_log`, or `get_trace` for stacks, attributes, and waterfalls. Tool descriptions and `inputSchema.examples` on the server mirror these patterns; prefer them over ad-hoc SQL. See [MCP tools](/reference/mcp-tools/).

**Events.** `query` on `events` or `errors` with `search` and/or a full `spec`. Filters: `issue_id`, `trace_id`, `release`, `session_id`, `user_hash` (or `@key` attributes). Bare words and quoted phrases search `message`. Pass `environment` on search sugar. Bounded install wait: `wait_for_event`. Detail: `get_event`.

**Logs.** `query` with `signal: logs` and `search` on body text plus `severity_text`, `severity_number`, `trace_id`, `resource_id`, `service_name`, and `range` or `from`/`to`. Page with `cursor` / `nextCursor`. Detail: `get_log`.

**Traces.** Recent roots: `spec.signal: spans` with filter `is_root: 1`, optional `txn_route` / `http_route` and error predicates for errors-only. Grouped volume/latency: `group_by` `txn_name` with aggregations `count` and `p95` on `duration_ns`. Waterfall: `get_trace`. Impact / `errorRate` sorts stay on `list_suspect_spans`, `list_database_queries`, and `run_report`.

**Metrics.** Names: read-only SQL on `metric_series` (`SELECT metric_name … GROUP BY metric_name`, optional substring in `WHERE`) or the `sql` example on MCP `query`. Series: `query` on `metric_points` with time bounds and `limit` ≤ 1000; narrow the window when the result is `truncated`. Name search on list routes still uses `GET /api/v1/metrics`.

## Related

- [REST API](/reference/rest-v1/) — auth, pagination, and query route summary
- [Organisation REST API](/reference/openapi/) — QuerySpec and SQL request schemas
- [MCP tools](/reference/mcp-tools/) — `query` and `describe_fields` parameters