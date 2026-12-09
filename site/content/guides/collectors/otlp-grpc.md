---
title: OTLP/gRPC
description: Opt-in OTLP/gRPC export to Talaria on port 443. HTTP remains the default.
section: guides
order: 35
---

OTLP/gRPC is **opt-in**. Collector templates and `talaria collector init` default to [OTLP/HTTP](/guides/collectors/otlp/). Use gRPC when you already run an `otlp` exporter and want protobuf over HTTP/2 without path-based HTTP routes.

## Endpoint

Public ingest uses **TLS on port 443** (not the origin listen port):

```
ingest-nz1.newtalaria.com:443
```

Other cells: `ingest-<cell>.newtalaria.com:443`. The CLI derives this from your OTLP base URL (`https://ingest-<cell>.newtalaria.com/otlp`) by dropping the `/otlp` path.

On the VPS, the ingest process listens for OTLP/gRPC on **:4317** (`TALARIA_OTLP_GRPC_PORT`, plaintext h2c). nginx terminates TLS on 443 and forwards to that listener with `grpc_pass`. You do not connect to :4317 from the public internet unless you run a custom, non-proxied hostname.

Standard OTLP collector services:

- `opentelemetry.proto.collector.trace.v1.TraceService/Export`
- `opentelemetry.proto.collector.logs.v1.LogsService/Export`
- `opentelemetry.proto.collector.metrics.v1.MetricsService/Export`

## Authentication

gRPC **metadata** carries the same project keys as HTTP headers. The auth interceptor accepts either:

- `x-api-key: <tal_sk_…|tal_pk_…>`, or
- `authorization: Bearer <tal_sk_…|tal_pk_…>`

Missing or malformed credentials return `UNAUTHENTICATED`. Use a **secret** key (`tal_sk_<env>_<cell>_…`) when you export logs (`logs:write`). A publishable key on logs returns `PERMISSION_DENIED` (`insufficient_scope`). Wrong ingest cell returns `FAILED_PRECONDITION` with `cell` and `url` trailers (same idea as HTTP `421`).

Never commit a real key. Generated configs use `${env:TALARIA_API_KEY}`.

## Enable in the CLI

Set protocol when you create or refresh `talaria.yaml`:

```bash
talaria collector init --protocol grpc --endpoint https://ingest-nz1.newtalaria.com/otlp
```

Or in `talaria.yaml`:

```yaml
ingest:
  endpoint: https://ingest-nz1.newtalaria.com/otlp
  protocol: grpc
```

Then `talaria collector plan` (or `apply`) emits the `otlp` exporter instead of `otlphttp`:

```yaml
exporters:
  otlp:
    endpoint: ingest-nz1.newtalaria.com:443
    compression: gzip
    headers:
      Authorization: Bearer ${env:TALARIA_API_KEY}
    tls:
      insecure: false
```

## Cloudflare

Proxied gRPC needs the zone **gRPC** network setting on. When it is off, Cloudflare answers with **403 Forbidden** and HTTP/OTLP on 443 still works. Prefer [OTLP/HTTP](/guides/collectors/otlp/) unless you have a reason to use gRPC and the edge setting is on.

## When to prefer HTTP

| Prefer OTLP/HTTP | Prefer OTLP/gRPC |
| --- | --- |
| Default for new projects and all official SDK recipes | You already standardize on the collector `otlp` exporter |
| `http/json` or simple `curl` debugging | Protobuf-only pipelines that already speak gRPC |
| No dependency on Cloudflare gRPC toggle | High-throughput collector batches where you have verified gRPC end-to-end |

## Limits and status codes

A single Export message may be up to **8 MiB** (handlers enforce this; HTTP ingest caps uncompressed bodies at **6 MiB**). gzip compression is supported.

| gRPC code | Typical meaning |
| --- | --- |
| OK | Accepted |
| `UNAUTHENTICATED` | Missing or invalid key |
| `PERMISSION_DENIED` | Insufficient scope |
| `FAILED_PRECONDITION` | Wrong cell (see trailers) |
| `INVALID_ARGUMENT` | Bad payload |
| `RESOURCE_EXHAUSTED` | Quota or rate limit (check `grpc-status-details-bin` for `RetryInfo`) |
| `UNAVAILABLE` | Temporary backend pressure (retry with backoff) |

Full protocol table: [OTLP reference](/reference/otlp/).