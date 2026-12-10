---
title: OTLP endpoint
description: OTLP/HTTP and OTLP/gRPC ingest URLs, authentication, payload caps, and status codes.
section: reference
order: 20
---

Talaria accepts OpenTelemetry Protocol (OTLP) over **HTTP** (protobuf or JSON) and **gRPC** (protobuf). Collector templates default to HTTP; gRPC is opt-in — see [OTLP/gRPC](/guides/collectors/otlp-grpc/).

## HTTP endpoint

```
https://ingest-nz1.newtalaria.com/otlp
```

Base URL. Clients append `/v1/traces`, `/v1/logs`, or `/v1/metrics`. Most SDKs and collectors do this when `OTEL_EXPORTER_OTLP_ENDPOINT` is set to the base.

Other cells use `https://ingest-<cell>.newtalaria.com/otlp`. Official SDKs (not collectors) talk to the origin without `/otlp`: `https://ingest-<cell>.newtalaria.com`.

## gRPC endpoint

```
ingest-nz1.newtalaria.com:443
```

TLS on 443. Export RPCs use the standard OTLP collector services (`TraceService/Export`, `LogsService/Export`, `MetricsService/Export`). The ingest process binds plaintext h2c on **:4317** behind nginx `grpc_pass`. Details: [OTLP/gRPC guide](/guides/collectors/otlp-grpc/).

## Authentication

**HTTP:** `Authorization: Bearer` plus a project key.

**gRPC:** metadata `x-api-key` or `authorization: Bearer` with the same key material.

Collectors should use a secret key (`tal_sk_<env>_<cell>_…`) with the signal's write scope. `POST /otlp/v1/logs` and logs Export require `logs:write` on a **secret** key; a publishable key is `403` / `PERMISSION_DENIED` (`insufficient_scope`).

## Protocol and compression

| Protocol | Support |
| --- | --- |
| `http/protobuf` | Supported (recommended default) |
| `http/json` | Supported |
| `grpc` | Supported (opt-in; [guide](/guides/collectors/otlp-grpc/)) |

gzip is supported and recommended on HTTP and gRPC. HTTP uncompressed bodies larger than **6 MiB** receive `413`. gRPC Export messages larger than **8 MiB** receive `INVALID_ARGUMENT`.

## HTTP status codes

| Code | Meaning |
| --- | --- |
| 200 | Accepted |
| 401 | Invalid or missing key |
| 403 | Insufficient scope |
| 413 | Body larger than 6 MiB after decompression |
| 429 | Rate limited (`Retry-After`) |
| 5xx | Retry with backoff |

## gRPC status codes

| Code | Meaning |
| --- | --- |
| OK | Accepted |
| `UNAUTHENTICATED` | Invalid or missing key |
| `PERMISSION_DENIED` | Insufficient scope |
| `FAILED_PRECONDITION` | Wrong ingest cell (`cell` / `url` trailers) |
| `INVALID_ARGUMENT` | Bad payload or message too large |
| `RESOURCE_EXHAUSTED` | Quota or rate limit |
| `UNAVAILABLE` | Retry with backoff |

How-to guides: [OTLP/HTTP](/guides/collectors/otlp/), [OTLP/gRPC](/guides/collectors/otlp-grpc/), [Kubernetes](/guides/collectors/kubernetes/), [SiteHost](/guides/collectors/sitehost/).