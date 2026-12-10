---
title: On-call and incidents
description: Schedules, escalation policies, org incidents, notifications, and how to ack or resolve from the dashboard, email links, REST, MCP, or CLI.
section: guides
order: 118
---

On-call ties alert rules and monitors to people and schedules. When something fires, Talaria opens an **org incident**, pages the right contacts, escalates on a timer if no one acknowledges, and keeps a timeline you can extend from the dashboard, agents, or automation.

## Dashboard routes

Open **On-call** in the [dashboard](https://one.newtalaria.com) (`one.newtalaria.com`). Paths are under your org slug:

| Area | Route |
| --- | --- |
| Incidents | `/o/{org}/on-call/incidents` (`?status=open` or `?status=resolved`) |
| Incident detail | `/o/{org}/on-call/incidents/{number}` |
| Schedules | `/o/{org}/on-call/schedules` |
| Schedule editor | `/o/{org}/on-call/schedules/{scheduleId}` (`new` for a draft) |
| Escalation policies | `/o/{org}/on-call/escalations` |
| Policy editor | `/o/{org}/on-call/escalations/{policyId}` |
| Notification routes | `/o/{org}/on-call/routes` |
| Your shifts | `/o/{org}/on-call/me` |

The incidents list shows display numbers such as **INC-12**, severity (SEV1–SEV4 in the UI; `critical`, `high`, `medium`, or `low` in the API), state, and title.

## Schedules and escalation

**Schedules** use **layers** with rotations (daily or weekly, handoff time, and timezone). Add **overrides** for one-off coverage. The schedule editor shows who is on call across the timeline.

**Escalation policies** are ordered **steps**: notify a schedule or a user, then wait N minutes, repeated up to K times. Alert rules can route to a sink (email, Slack, Microsoft Teams, webhook, or PagerDuty) or to an escalation policy. When an incident triggers, the policy runs in the API with short lag (target under 30 seconds).

Copy a schedule id from the schedule editor when you call `GET /api/v1/oncall/now` or `talaria oncall now`.

## How incidents open and move

An incident opens when:

- an alert rule fires (dedup key = rule plus group),
- an uptime or check-in monitor fails,
- someone creates one in the dashboard,
- automation calls `POST /api/v1/incidents`,
- or an agent acks or resolves after you [connect](/agents/mcp/).

**States** are `triggered` → `acknowledged` → `resolved`. **Source** is `alert`, `monitor`, `manual`, or `mcp`. At most one open incident exists per org for a given dedup key.

The **timeline** records state changes, notifications, comments, and auto-attached evidence (linked alert, top issue, deploy verdict, investigation pack). Coding agents see that evidence when they call `get_incident`.

From incident detail, **Publish to status page** (or **Post status update** when already linked) pushes customer-facing copy to a [status page](/guides/status-pages/).

## One-click ack and resolve

Notification messages can include signed, short-lived links to a small HTML page:

`https://api.newtalaria.com/oncall/ack/{token}`

Use **Acknowledge** or **Resolve** there without signing into the dashboard. Resolved incidents show a read-only page.

## REST API

Incidents and on-call queries live on `https://api.newtalaria.com` under `/api/v1`. Authenticate with a project **secret key** (`tal_sk_…`) that includes the right scope on the org’s project keys, or use a bearer token from `talaria auth` when the CLI shares your session.

| Method | Path | Scope |
| --- | --- | --- |
| GET | `/api/v1/incidents` | `incidents:read` |
| POST | `/api/v1/incidents` | `incidents:write` |
| GET | `/api/v1/incidents/{incidentNumber}` | `incidents:read` |
| POST | `/api/v1/incidents/{incidentNumber}/ack` | `incidents:write` |
| POST | `/api/v1/incidents/{incidentNumber}/resolve` | `incidents:write` |
| POST | `/api/v1/incidents/{incidentNumber}/notes` | `incidents:write` |
| GET | `/api/v1/oncall/now?scheduleId=…` | `oncall:read` |

`GET /api/v1/incidents` accepts optional `status` (`open` or `resolved`), `limit`, and `offset`. Create body requires `title` and `severity`; optional `projectId` and `escalationPolicyId`. Notes require a `body` string (1–4000 characters after trim).

Full request and response shapes: [OpenAPI catalog](/reference/openapi/).

Example with curl:

```bash
export TALARIA_API_KEY='tal_sk_prod_nz1_…'
curl -sS "https://api.newtalaria.com/api/v1/incidents?status=open&limit=20" \
  -H "Authorization: Bearer $TALARIA_API_KEY"
```

## MCP

After [MCP and agents](/agents/mcp/) is connected, the **Incidents** toolset includes:

- `list_incidents` — org incidents, newest first (`openOnly` hides resolved)
- `get_incident` — one incident with timeline and evidence
- `ack_incident` — acknowledge (`mcp:operate`, idempotent)
- `resolve_incident` — resolve (`mcp:operate`, idempotent)
- `add_incident_note` — timeline note (`mcp:operate`)
- `who_is_on_call` — current on-call for one or all schedules (`scheduleId`, optional `at`)

Parameters and scopes: [MCP tools](/reference/mcp-tools/#incidents).

## CLI

The Go CLI from [get.newtalaria.com/cli](https://get.newtalaria.com/cli) mirrors the REST routes. Set `TALARIA_API_KEY` to a project secret key, or sign in so the CLI can use your session token. Optional `--url` overrides the API origin.

```bash
talaria incident list --status open
talaria incident get 12
talaria incident ack 12
talaria incident resolve 12
talaria incident note 12 'Rollback completed'
talaria oncall now --schedule-id '<schedule-uuid>'
```

Incident numbers accept `12` or `INC-12`. Pass `--json` for machine-readable output. Command reference: [CLI](/cli/).

## Limits in this release

Phone and SMS paging, a dedicated mobile app, and postmortem templates beyond timeline notes are not in the current product scope. Web push works where the browser allows it.

## Related

- [Status pages](/guides/status-pages/)
- [Monitors](/guides/monitors/)
- [OpenAPI catalog](/reference/openapi/)
- [Environments and API keys](/get-started/environments-and-api-keys/)