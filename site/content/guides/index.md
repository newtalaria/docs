---
title: Guides
description: How-tos for collectors, OpenTelemetry quickstarts, product modules, query language, and other jobs.
section: guides
order: 10
---

Guides are job-shaped. Start with a collector if you want logs, traces, or host metrics next to your SDK signals, then open a module guide for the product area you are configuring.

## Collectors

- [Collectors overview](/guides/collectors/)
- [OTLP/HTTP](/guides/collectors/otlp/)
- [OTLP/gRPC](/guides/collectors/otlp-grpc/) (opt-in; HTTP stays the default)
- [Kubernetes](/guides/collectors/kubernetes/)
- [SiteHost containers](/guides/collectors/sitehost/)
- [SiteHost case study](/guides/collectors/sitehost-case-study/)

## OpenTelemetry quickstarts

These stacks do not have an official Talaria SDK. Point the upstream OpenTelemetry exporter at Talaria:

- [Python](/guides/collectors/python/)
- [FastAPI](/guides/collectors/fastapi/)
- [Java](/guides/collectors/java/)
- [Go](/guides/collectors/go/)
- [.NET](/guides/collectors/dotnet/)
- [Ruby](/guides/collectors/ruby/)

If you already export OTLP, change only the endpoint, protocol, and headers — see [OTLP/HTTP](/guides/collectors/otlp/) or [OTLP/gRPC](/guides/collectors/otlp-grpc/) when you need gRPC.

## Product modules

v2 modules share one envelope and one [query layer](/guides/query-language/). Dashboard, MCP, and REST expose the same data where it makes sense.

**Core telemetry** (logs, traces, metrics, errors) lands through collectors and SDKs; explore it with the [query language](/guides/query-language/) and the dashboard explorers.

| Module | Guide |
| --- | --- |
| Status pages | [Status pages](/guides/status-pages/) |
| On-call lite | [On-call and incidents](/guides/on-call-and-incidents/) |
| LLM observability | [LLM observability](/guides/llm-observability/) |
| Session replay and RUM | [Session replay and RUM](/guides/session-replay-and-rum/) |
| Product analytics | [Analytics](/guides/analytics/) |

## Query language

Structured search, QuerySpec, and read-only SQL across signals:

- [Query language](/guides/query-language/)

## Features and cross-cutting jobs

- [Monitors](/guides/monitors/)
- [Releases](/guides/releases/)
- [Feature flags](/guides/feature-flags/)
- [Runtime](/guides/runtime/)
- [Source maps](/guides/source-maps/)
- [GitHub Actions](/guides/github-actions/)
- [Cookie banners](/guides/cookie-banners/)

## Related

- [Self-host and deploy](/deploy/)
- [SDK hub](/sdk/)