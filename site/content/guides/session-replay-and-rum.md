---
title: Session replay and RUM
description: Real-user metrics in Insights, session replay capture and privacy, dashboard routes, and MCP tools for agents.
section: guides
order: 125
---

Real-user monitoring (RUM) and session replay come from the official **browser** SDKs (`@newtalaria/browser`, React, Next.js, and Laravel or Silverstripe injected browser bundles). Flutter and server SDKs do not record DOM replay; they can still contribute backend traces and events that appear on a session timeline when linked by `session_id`.

Turn replay on in [project settings](/get-started/project-settings/), respect [cookie-banner consent](/guides/cookie-banners/) for replay and analytics, and let `GET /v1/sdk-config` drive capture mode and sample rates — not one-off init flags.

## RUM and web vitals

The browser SDK sends web-vital measurements (LCP, INP, CLS, TTFB) with session context. **Insights → Web vitals** in the [dashboard](https://one.newtalaria.com) aggregates p75, Apdex, JS error rate, and trends, with device and country breakdowns when sessions exist.

| Area | Route |
| --- | --- |
| Web vitals overview | `/o/{org}/insights/web-vitals` |

Scope follows the project selector and time range in the URL. Per-session vitals also appear on the session view (see below).

## Session replay

Replay records DOM snapshots and user interactions into rrweb segments uploaded to `POST /v1/replays` and `POST /v1/replays/segments` (scope `replays:write`). See [Ingest API](/reference/ingest-api/).

### Capture modes

Project settings (and MCP `update_project_settings` with `mcp:setup`) set **`replayMode`**:

| Mode | Behaviour |
| --- | --- |
| `off` | No recording. |
| `onError` | Buffer in memory; upload when an error occurs in the last **60 seconds** (`errorWindowSeconds` on sdk-config). |
| `sampled` | Keep a fraction of sessions (`replaySessionSampleRate`). |
| `always` | Record every session the SDK starts. |

`replayEnabled` tracks the mode (`off` is false). Session replay and heatmaps are metered — confirm with the operator before enabling through MCP.

### Dashboard routes

| Area | Route |
| --- | --- |
| Replay list | `/o/{org}/explore/replays` |
| Session replay viewer | `/o/{org}/explore/replays/{sessionId}` |
| Replays for one issue | `/o/{org}/issues/{issueId}/replays` |
| Session from analytics | `/o/{org}/explore/analytics/sessions/{projectId}/{sessionId}` |

`{sessionId}` is the envelope **`session_id`** stored on events and spans. The replay list row links with the same id when present.

The **session view** combines a replay player (when a recording exists), a merged **Activity** timeline (errors, clicks, logs, vitals, backend traces), and a **Vitals** tab with LCP, INP, and CLS rated Good / Needs improvement / Poor. Append `?t=` as a seek offset in milliseconds to jump the player. If replay is still processing or was not captured, the UI explains why (sampling, privacy rules, consent, or replay disabled).

## Privacy and redaction

Masking defaults stay **on**: `maskAllInputs`, `maskAllText`, and `blockAllMedia` in sdk-config and project settings. If a privacy field is missing from sdk-config, official SDKs must keep masking on.

### Markers and selectors

Mark sensitive DOM with `data-talaria-private`, `data-talaria-mask`, `data-talaria-block`, `data-private`, or class `talaria-private`. Project settings also accept CSS selector lists (up to **50** selectors, **200** characters each): `replayMaskSelectors`, `replayUnmaskSelectors`, `replayBlockSelectors`, `replayUnblockSelectors`, and `replayIgnoreSelectors` (not recorded at all).

Apply **`replayDropUrlPatterns`** (globs such as `/admin/*`) and **`replayDropCssSelectors`** on the client before upload; the server applies the same rules again at ingest for replays and heatmaps. Matching views and clicks are not stored.

### What ingest always strips

On each replay segment (shared rrweb JSON), the server redacts:

- Email addresses and tokens (project ingest redaction presets)
- Password fields, always
- Other text inputs when **Mask all inputs** is on
- Private nodes and drop-rule matches

Dropped content is replaced with **`redacted by rule`**. Stored replays set `redactedByRule` when a rule matched; the dashboard shows a **Redacted by rule** badge.

Server-side ingest behaviour is covered by tests in the Talaria server repo; per-SDK client recorder defaults are tracked separately — treat unverified client cells as “follow sdk-config fail-safe defaults” until that SDK is measured in-repo.

Shorter **`replayRetentionDays`** than plan retention is supported. Operators can delete one recording from the dashboard, which removes object-store segments and derived heatmap rows for that session.

## MCP

After [MCP and agents](/agents/mcp/) is connected, use the **Events** toolset for replay metadata (no recording bytes in tool output):

### `get_replay`

Returns a **summary** only: URL, duration, status. Parameters: `projectId`, `replayId`. Open the dashboard replay viewer for the actual recording.

### `get_event`

Returns one error or event with stack, breadcrumbs, release, user, **session**, and `dashboardUrl`. Use the session id to correlate with `get_replay` or the session routes above.

### `wait_for_event`

Polls until a matching event appears. Filter with `sessionId`, `issueId`, `release`, `environment`, or `query`. Prefer MCP **`query`** for one-shot lists.

Session-shaped **analytics reports** (no end-user identity) use MCP **`run_report`** with `kind: sessions` — start with `describe: true`. Parameters: [MCP tools](/reference/mcp-tools/).

When you report results to a human, include **`dashboardUrl`** from tool output so they can open the same view in the browser.

## Related

- [Project settings](/get-started/project-settings/) — replay mode, sample rates, privacy selectors
- [Analytics](/guides/analytics/) — product events and heatmaps alongside RUM
- [Cookie banners](/guides/cookie-banners/) — consent before replay upload
- [JavaScript SDK](/sdk/javascript/) — browser init and remote config
- [MCP tools](/reference/mcp-tools/) — Events and Performance toolsets
- [Billing](/billing/) — metered replay and RUM