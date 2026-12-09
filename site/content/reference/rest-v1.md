---
title: REST API
description: Organisation-scoped REST reads and writes with tal_org_ tokens.
section: reference
order: 32
---

The public REST API is the organisation control-plane on `api.newtalaria.com`. It is not ingest. SDKs keep using `ingest-<cell>.newtalaria.com` `/v1/…` with project keys (`tal_pk_` / `tal_sk_`). Alert notification webhooks themselves are not called through this API (you can only set their URLs on a project).

The generated route table, including every `POST`, `PATCH`, and `DELETE`, is on [Organisation REST API](/reference/openapi/). The OpenAPI document is `GET https://api.newtalaria.com/api/v1/openapi.json` (no token).

## Auth

Mint an organisation token in **Org settings → API tokens**. Send it as `Authorization: Bearer <token>`. The token looks like `tal_org_<cell>_<49 chars>` and names its cell the same way ingest keys do. A token from another cell gets 421 `wrong_cell`.

For writes, tick **Write (organisation-wide)** when you create the token, or limit write to selected projects (`write:project:<uuid>`). `read` is always included. The raw secret is shown once.

Scopes (`ApiTokenScope`):

| Scope | Access |
| --- | --- |
| `read` | Read every project in the organisation |
| `read:project:<uuid>` | Read that project only |
| `write` | Create, update, or delete projects, alerts, monitors, and API keys in the organisation. Creating a project requires this org-wide scope |
| `write:project:<uuid>` | The same writes, limited to that project |

Missing a scope is 403 `insufficient_scope`. A missing or invalid token is 401 `invalid_key`. Every token is limited to 60 requests per minute on every plan; 429 `rate_limited` carries `Retry-After`.

Only organisation admins can create or revoke tokens (`manageOrgSettings`). Create requires the same step-up as project API keys. Create and revoke write authorization audit rows.

## Base URL

`https://api.newtalaria.com`

`/api/v1/…` stays off `/v1/` so it never collides with SDK ingest. `ingest-<cell>.newtalaria.com/api/v1/…` is 404.

## Pagination and filters

List routes take a signed `cursor` and `limit` (default 50, max 100). Filters are the same bounded keys as the MCP list tools. Structured queries and guarded read-only SQL use the [query routes](#query) instead.

## Idempotency

`POST` create is idempotent on a natural key. A repeat with the same configuration returns **200** and the existing resource (no second row). A repeat with the same key but a **different** configuration is **409** `conflict`.

| Resource | Key | Same-config repeat | Different-config repeat |
| --- | --- | --- | --- |
| Project | `slug` (generated from `name` when omitted) | 200, existing project | 200, existing project (slug match only; name and other fields are not compared) |
| Alert | `name` in the project | 200, existing alert | 409 |
| Monitor | `slug` in the project | 200, existing monitor (without a new `monitorToken`) | 409 |
| API key | `name` in the project, plus the same class, scopes, environment, domains, and expiry | 200, existing key (without `keyValue`) | 409 |

A first create is **201** with a `Location` header. Cron and heartbeat 201 bodies include `monitorToken` (`tal_mon_…`) once; list, get, update, and an idempotent 200 never return it again. API key 201 bodies include `keyValue` once the same way.

## If-Match

`PATCH` and `DELETE` require an `If-Match` header equal to the resource's current `updatedAt` (UTC ISO-8601, as returned on the resource). `*` is also accepted. Surrounding quotes and a `W/` prefix are ignored.

A missing header is 400 `invalid_body` (`If-Match header with resource updatedAt is required`). A mismatch is 409 `conflict` (`If-Match does not match current updatedAt`).

## Endpoints

Read (a `read` or `read:project:<uuid>` token):

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/v1/issues` | `projectId`, `status`, `search`, `environment`, `cursor`, `limit` |
| GET | `/api/v1/events` | `projectId`, `query`, `issueId`, `userId`, `sessionId`, `release`, `traceId`, `from`, `to`, `environment`, `cursor`, `limit` |
| GET | `/api/v1/traces` | `projectId`, `errorsOnly`, `route`, `from`, `to`, `environment`, `cursor`, `limit` |
| GET | `/api/v1/logs` | `projectId`, `q`, `traceId`, `serviceName`, `environment`, `severity`, `from`, `to`, `cursor`, `limit` |
| GET | `/api/v1/metrics` | `projectId`, `name`, `aggregation`, `from`, `to`, `environment`, `cursor`, `limit` |
| POST | `/api/v1/query` | Body: QuerySpec (`signal`, `time`, optional `search`, `filter`, aggregations, `limit` max 1000, `cursor`) |
| POST | `/api/v1/query/explain` | Body: QuerySpec; compiled SQL only |
| POST | `/api/v1/query/sql` | Body: `{ "sql", "params"? }` — single read-only `SELECT` on allow-listed envelope tables |
| GET | `/api/v1/query/fields` | Required `signal`; columns, aggregations, and search syntax (MCP `describe_fields` equivalent) |
| GET | `/api/v1/reports` | Organisation saved reports |
| GET | `/api/v1/reports/{reportId}` | One saved report |
| POST | `/api/v1/reports/run` | AN0 `ReportSpec` (`signal` + `projectId` + the same filters) |
| POST | `/api/v1/exports` | Async NDJSON per signal and project for a date range (max 31 days) |
| GET | `/api/v1/exports/{exportId}` | Status and a signed download URL (expires in 24 hours) |
| GET | `/api/v1/exports/download` | HMAC-signed download; no Bearer token |
| GET | `/api/v1/openapi.json` | Generated OpenAPI document |
| GET | `/api/v1/organization` | Token org metadata |
| GET | `/api/v1/projects` | Projects the token can read |
| GET | `/api/v1/projects/{projectId}` | One project |
| GET | `/api/v1/projects/{projectId}/alerts` | Alerts in the project |
| GET | `/api/v1/projects/{projectId}/alerts/{alertId}` | One alert |
| GET | `/api/v1/projects/{projectId}/monitors` | Monitors in the project |
| GET | `/api/v1/projects/{projectId}/monitors/{monitorId}` | One monitor |
| GET | `/api/v1/projects/{projectId}/api-keys` | API keys in the project (prefix only, never the secret) |
| GET | `/api/v1/projects/{projectId}/api-keys/{apiKeyId}` | One API key (prefix only) |

Event payloads omit `extra`, stack traces, and breadcrumbs.

`ReportSignal` is `issues`, `events`, `traces`, `logs`, or `metrics`.

Write (a `write` or `write:project:<uuid>` token; creating a project needs org-wide `write`):

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/v1/projects` | Body: `name` (required), optional `slug`, `description`, and notification sink fields. See [Idempotency](#idempotency) |
| PATCH | `/api/v1/projects/{projectId}` | `If-Match` required. `name`, `slug`, `description`, `isActive`, sink fields |
| DELETE | `/api/v1/projects/{projectId}` | `If-Match` required. 204 |
| POST | `/api/v1/projects/{projectId}/alerts` | `name` and `query` required, plus `timeWindowSeconds` and `notificationChannels`. See [Idempotency](#idempotency) |
| PATCH | `/api/v1/projects/{projectId}/alerts/{alertId}` | `If-Match` required |
| DELETE | `/api/v1/projects/{projectId}/alerts/{alertId}` | `If-Match` required. 204 |
| POST | `/api/v1/projects/{projectId}/monitors` | See [Monitors](#monitors) |
| PATCH | `/api/v1/projects/{projectId}/monitors/{monitorId}` | `If-Match` required. Fields depend on `kind` |
| DELETE | `/api/v1/projects/{projectId}/monitors/{monitorId}` | `If-Match` required. 204 |
| POST | `/api/v1/projects/{projectId}/api-keys` | `name` required. The secret is in `keyValue` on 201 only |
| PATCH | `/api/v1/projects/{projectId}/api-keys/{apiKeyId}` | `If-Match` required. Does not rotate or return the secret |
| DELETE | `/api/v1/projects/{projectId}/api-keys/{apiKeyId}` | `If-Match` required. 204 |

Writes are audited. Write routes also require that the token still has a creator user (the admin who minted it).

## Query

`POST /api/v1/query` runs a [QuerySpec](https://api.newtalaria.com/api/v1/openapi.json) against ClickHouse with server-enforced org and project scope. Optional `search` is parsed into filters and **AND**ed with `filter` when both are set. Responses include rows and an opaque `cursor` for the next page.

`POST /api/v1/query/sql` accepts one guarded `SELECT` or `WITH … SELECT` over envelope tables (`spans`, `events`, `logs`, `metric_series`, and others documented in the guide). Named parameters use `{name:Type}` placeholders in `sql` and a `params` object in the body.

`GET /api/v1/query/fields?signal=logs` (and the same signal enum as QuerySpec) returns allow-listed columns, aggregations, group-by fields, attribute keys, and search grammar hints.

Query routes use the same bearer and 60 requests per minute limit as other org API reads. Search grammar, SQL rules, validation codes, and MCP recipes are in [Query language](/guides/query-language/).

## Monitors

`kind` is `uptime`, `cron`, or `heartbeat`. `slug` is required on create. If `kind` is omitted and `url` is present, the server treats the monitor as `uptime`. Otherwise `kind` is required.

GET responses include `id`, `projectId`, `slug`, `kind`, `status`, schedule fields, `marginSeconds`, `maxRuntimeSeconds`, `createdAt`, and `updatedAt`. They never include `monitorToken`. Cron and heartbeat check-ins stay on ingest: `POST /v1/check-ins` with `Authorization: Bearer` and the monitor token (`tal_mon_…`), not under `/api/v1`. See [Monitors](/guides/monitors/).

### Cron

Create (`POST …/monitors`, `"kind": "cron"`):

| Field | Required | Notes |
| --- | --- | --- |
| `slug` | yes | Idempotency key in the project |
| `kind` | yes | `cron` |
| `crontab` | yes | Five-field cron expression |
| `timezone` | no | IANA name. Defaults to `UTC` |
| `marginSeconds` | no | Defaults to `60` |
| `maxRuntimeSeconds` | no | Omit to leave it unset |

201 includes `monitorToken` once. Update (`PATCH`) requires `If-Match` and at least one of `crontab`, `timezone`, `marginSeconds`, `maxRuntimeSeconds`. You cannot change `kind` or `slug` on PATCH.

### Heartbeat

Create (`"kind": "heartbeat"`):

| Field | Required | Notes |
| --- | --- | --- |
| `slug` | yes | Idempotency key in the project |
| `kind` | yes | `heartbeat` |
| `intervalSeconds` | yes | Expected check-in interval |
| `marginSeconds` | no | Defaults to `60` |
| `maxRuntimeSeconds` | no | Omit to leave it unset |

201 includes `monitorToken` once. Update requires `If-Match` and at least one of `intervalSeconds`, `marginSeconds`, `maxRuntimeSeconds`.

### Uptime

Create with `"kind": "uptime"` or by sending `url` and omitting `kind`. Required: `slug`, `url`, `method`, `intervalSeconds`, `timeoutSeconds`. Optional: `expectedStatus`, `expectedKeyword`. 201 may include `awaitingPayment`. There is no `monitorToken`. Update requires `If-Match` and at least one of those URL, method, interval, timeout, or expected-status/keyword fields.

## Errors

Errors are `application/problem+json` (RFC 9457), same as ingest `/v1`. Branch on `code`: `invalid_key` (401), `insufficient_scope` (403), `wrong_cell` (421), `not_found` (404), `rate_limited` (429), `invalid_body` (400), `conflict` (409). Every response carries a `Request-Id` header. See [Error types](/reference/errors/).

## Related

- [Query language](/guides/query-language/) — search grammar, read-only SQL, and agent recipes
- [Organisation REST API](/reference/openapi/) — generated route table from the public OpenAPI document
- [Ingest API](/reference/ingest-api/) — project keys and `/v1` routes, including `POST /v1/deploys`
- [Releases](/guides/releases/) — record a deploy from CI
- [Monitors](/guides/monitors/) — check-ins with a `tal_mon_…` token
- [Environments and API keys](/get-started/environments-and-api-keys/) — publishable and secret ingest keys
- [Error types](/reference/errors/) — RFC 9457 `code` and `type` anchors
