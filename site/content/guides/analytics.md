---
title: Analytics
description: Product analytics ingest, visitor consent, Insights dashboard routes, envelope joins, and MCP reports.
section: guides
order: 150
---

Product analytics measures how people use your app: funnels, retention, paths, trends, events, saved reports, geo, and heatmaps. Official SDKs send events to `POST /v1/analytics` on the ingest host (`https://ingest-nz1.newtalaria.com` for nz1) when the key has `analytics:write` and analytics is enabled in [project settings](/get-started/project-settings/).

In v2, analytics rows sit on the same **envelope** as logs, traces, errors, and replay. Each event can carry `session_id`, a hashed `user_id`, `release`, and `trace_id` so you can tie conversions to errors, deploys, and backend spans from the dashboard and from [Query language](/guides/query-language/) (`analytics_events` and cross-signal filters).

Product analytics is off until you turn it on in project settings. Heatmaps need analytics on plus the heatmap switch there.

## Dashboard routes

Open **Insights → Product analytics** in the [dashboard](https://one.newtalaria.com). Paths use your org slug; scope follows `project`, `env`, and `range` in the URL (missing `project` means all projects you can access):

| Area | Route |
| --- | --- |
| Overview tabs (funnels, retention, paths, trends, events) | `/o/{org}/insights/analytics` (`?tab=funnels` and siblings) |
| Saved reports list | `/o/{org}/insights/analytics?tab=reports` |
| New report (builder) | `/o/{org}/insights/analytics/new` |
| One saved report | `/o/{org}/insights/analytics/{insightId}` |
| Geo | `/o/{org}/insights/analytics/geo` |
| Click heatmaps | `/o/{org}/insights/analytics?tab=heatmaps` |
| Screen heatmaps | `/o/{org}/insights/analytics?tab=screens` |
| Event detail | `/o/{org}/insights/analytics/events/{projectId}/{eventId}` |
| Session timeline (analytics) | `/o/{org}/insights/analytics/sessions/{projectId}/{sessionId}` |
| Heatmap view | `/o/{org}/insights/analytics/heatmaps/{projectId}/{viewId}` |
| Screen heatmap view | `/o/{org}/insights/analytics/screens/{projectId}/{viewId}` |

The main surface tabs are **Funnels**, **Retention**, **Paths**, **Trends**, and **Events**. URLs such as `?tab=reports` or `?tab=insights` still open the reports and insights surfaces; prefer the routes above for bookmarks and deep links.

Append `?edit=1` on a saved report to open the builder. For replay-backed session investigation, see [Session replay and RUM](/guides/session-replay-and-rum/).

## Events

Use `track`, `page`, `screen`, and `identify` on the official SDK analytics API. JavaScript exposes `Talaria.analytics.track` (and the same verbs). Flutter's `TalariaNavigatorObserver` emits `$screen` as you navigate. There is no click autocapture; send the events you care about.

```ts
Talaria.analytics.identify('user-123');
Talaria.analytics.page('Pricing');
Talaria.analytics.track('signup_completed', { plan: 'team' });
```

Browser and mobile clients attach envelope fields when the active session and trace context are available, so issue and release views can show analytics impact without a separate correlation step.

## Consent

Browser and Flutter clients wait for visitor consent before they send analytics. CookieYes, Cookiebot, and Google Consent Mode (`analytics_storage`) are followed automatically. Any other banner should call `optIn()` after agreement and `optOut()` to stop. A page with no banner can set `publicAnalytics: true` when that is appropriate.

See [Cookie banners](/guides/cookie-banners/). Error capture does not wait for a banner.

## Heatmaps

Heatmaps need analytics on, the heatmap switch on in project settings, and the same consent as analytics. Click heatmaps use DOM coordinates from the browser SDK; screen heatmaps use Flutter or mobile `$screen` and related screen events.

Heatmap snapshots upload to `POST /v1/heatmaps` and screen endpoints on the ingest host (`analytics:write`). See [Ingest API](/reference/ingest-api/).

## MCP

After you [connect MCP](/agents/mcp/), agents can **`run_report`** (execute a saved report or a spec JSON from the dashboard) and **`save_report`** (persist a private or proposed report). Parameters and scopes: [MCP tools](/reference/mcp-tools/).

For ad-hoc discovery over raw rows, use MCP **`query`** on the `analytics_events` signal or read-only SQL on **`analytics_events`** as described in [Query language](/guides/query-language/). Free-text search on that signal resolves to `event_name`.

## Related

- [Project settings](/get-started/project-settings/)
- [Ingest API](/reference/ingest-api/)
- [Query language](/guides/query-language/)
- [Session replay and RUM](/guides/session-replay-and-rum/)
- [Billing](/billing/) — what is metered lives on [pricing](https://www.newtalaria.com/pricing)