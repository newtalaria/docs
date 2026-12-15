---
title: Collectors
description: Send logs, traces, and metrics to Talaria with the OpenTelemetry Collector or an OTLP exporter.
section: guides
order: 20
---

A collector sits next to your app, tails logs or scrapes metrics, and exports **OTLP/HTTP** to Talaria by default. Official SDKs can send errors and traces on their own; use a collector when you want file logs, host metrics, or a vendor-neutral pipeline.

## Pick a guide

| Situation | Guide |
| --- | --- |
| You already have an OTel SDK or collector | [OTLP/HTTP](/guides/collectors/otlp/) |
| You need OTLP/gRPC (opt-in) | [OTLP/gRPC](/guides/collectors/otlp-grpc/) |
| Kubernetes | [Kubernetes](/guides/collectors/kubernetes/) |
| SiteHost PHP containers | [SiteHost containers](/guides/collectors/sitehost/) |
| SiteHost case study (verification, assumptions, limits) | [SiteHost case study](/guides/collectors/sitehost-case-study/) |
| Python, FastAPI, Java, Go, .NET or Ruby without a Talaria SDK | [Python](/guides/collectors/python/), [FastAPI](/guides/collectors/fastapi/), [Java](/guides/collectors/java/), [Go](/guides/collectors/go/), [.NET](/guides/collectors/dotnet/), [Ruby](/guides/collectors/ruby/) |

## Rules that apply everywhere

- Default export is **OTLP/HTTP** (`http/protobuf` recommended, `http/json` accepted). [OTLP/gRPC](/guides/collectors/otlp-grpc/) is opt-in on port 443 (`talaria collector init --protocol grpc`).
- Hosted ingest is `https://ingest-<cell>.newtalaria.com/otlp`. The nz1 example is `https://ingest-nz1.newtalaria.com/otlp`.
- Authenticate with `Authorization: Bearer` and a project key. **Logs** require a secret key with `logs:write`.
- Uncompressed bodies larger than **6 MiB** receive `413`.
- The CLI pins **otelcol-contrib 0.164.0** and writes HTTP/2 ping settings so idle connections through a proxy are redialled (`http2_read_idle_timeout: 10s`, `http2_ping_timeout: 5s`, `keepalive.idle_conn_timeout: 60s`).

Generate a config with `talaria collector init` (see the [CLI](/cli/)); templates use the `otlphttp` exporter unless you pass `--protocol grpc`.
