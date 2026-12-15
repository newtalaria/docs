---
title: Status pages
description: Publish a public health page at status.newtalaria.com, driven by monitors, incidents, and maintenance updates.
section: guides
order: 115
---

A status page tells customers whether your services are up. You configure it in the [dashboard](https://one.newtalaria.com); visitors read server-rendered HTML that loads without the Flutter app and caches at the edge.

## Open the editor

Under **Monitors**, choose **Status pages** (`/o/{org}/status-pages`). Users with `manageStatusPages` can create pages, edit components, post incidents or maintenance, manage subscribers, and publish.

Create a page with a title and slug. The slug becomes the public address on `https://status.newtalaria.com/{slug}`. It must be 2–63 characters, lowercase letters, numbers, and hyphens, starting with a letter or number (`^[a-z0-9][a-z0-9-]{1,62}$`). Names such as `api`, `status`, `subscribe`, and `healthz` are reserved.

The list shows overall health, visibility (public or password), and subscriber counts. Open a row to edit.

## Components and monitors

Add **components** (grouped rows on the public page). Each component can link one or more **uptime monitors** from the same organisation. Its displayed state is the worst linked monitor state, unless you set a manual override: operational, degraded, partial outage, major outage, or maintenance.

Uptime checks come from [Monitors](/guides/monitors/) (HTTP URL monitors and related kinds). Link monitors in the component editor so probe results roll up into the page.

## Incidents and maintenance

From the page editor, open **Incidents** or **Maintenance** to create a **post** with a title and markdown updates. Active incident posts show a banner on the published page and can email subscribers. Resolve or complete the post when the work is done.

From **On-call → Incidents**, an open org incident can **Publish to status page** (or **Post status update** when already linked) to create or extend the linked status post.

## Publish and preview

Draft edits stay private until you **Publish**. The live preview in the dashboard approximates the summary; full HTML is rendered on the server when you publish.

Password-protected pages ask visitors for a password on first load (form `POST` to the public URL). Public pages skip that step.

## Public URLs and feeds

Production hosts:

| Resource | URL |
| --- | --- |
| HTML page | `https://status.newtalaria.com/{slug}` |
| JSON summary | `https://status.newtalaria.com/{slug}/status.json` |
| Atom feed | `https://status.newtalaria.com/{slug}/feed.atom` |

Email subscription uses `https://status.newtalaria.com/{slug}/subscribe` (double opt-in via confirm link), and unsubscribe links on each message.

On a local stack, the same resources are under `/status/{slug}` on the web port (for example `/status/{slug}/status.json`).

## Subscribers

Public pages can offer email sign-up after publish. Confirmed and pending subscribers appear in the **Subscribers** tab. Removing a subscriber stops further email for that page.

## API, MCP, and CLI

Status page configuration and publishing use dashboard RPC today. There are no status-page routes under `/api/v1` in the public REST catalog, no dedicated MCP tools, and no CLI subcommands (distinct from `talaria status`, which reports install heartbeat).

## Related

- [Monitors](/guides/monitors/)
- [Environments and API keys](/get-started/environments-and-api-keys/)