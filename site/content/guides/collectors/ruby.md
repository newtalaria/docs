---
title: Ruby
description: Send OpenTelemetry traces and logs from Ruby to Talaria over OTLP/HTTP.
section: guides
order: 105
---

Talaria does not ship a Ruby SDK. Use the upstream OpenTelemetry Ruby SDK and export OTLP/HTTP. Ruby logs use the OpenTelemetry Logs SDK, which upstream still marks as development.

## Environment

```bash
export OTEL_SERVICE_NAME="your-service"
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment=production"
export OTEL_TRACES_EXPORTER="otlp"
export OTEL_METRICS_EXPORTER="otlp"
export OTEL_LOGS_EXPORTER="otlp"
export OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest-nz1.newtalaria.com/otlp"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer ${TALARIA_API_KEY}"
```

`TALARIA_API_KEY` must be a **secret** key (`tal_sk_<env>_<cell>_…`) when you send logs (`logs:write`). Leave the placeholder in the shell; do not commit a real key. This recipe uses OTLP/HTTP (`http/protobuf`). For OTLP/gRPC (traces, metrics, and logs), see [OTLP/gRPC](/guides/collectors/otlp-grpc/) and `talaria collector init --protocol grpc`. The endpoint is the OTLP **base** URL; the SDK or collector appends `/v1/traces`, `/v1/logs`, and `/v1/metrics`.

## Install and run

```ruby
source "https://rubygems.org"

gem "opentelemetry-sdk"
gem "opentelemetry-exporter-otlp"
gem "opentelemetry-logs-sdk"
gem "opentelemetry-exporter-otlp-logs"
```

`OpenTelemetry::SDK.configure` reads `OTEL_SERVICE_NAME` and the `OTEL_EXPORTER_OTLP_*` environment above. One span and one log:

```ruby
require "opentelemetry/sdk"
require "opentelemetry/exporter/otlp"
require "opentelemetry-logs-sdk"
require "opentelemetry/exporter/otlp_logs"

# Reads OTEL_SERVICE_NAME, OTEL_EXPORTER_OTLP_ENDPOINT and OTEL_EXPORTER_OTLP_HEADERS.
OpenTelemetry::SDK.configure

tracer = OpenTelemetry.tracer_provider.tracer("guide")
logger = OpenTelemetry.logger_provider.logger(name: "guide")

tracer.in_span("otel-guide-check") do
  logger.on_emit(severity_text: "WARN", body: "otel guide ruby log")
end

OpenTelemetry.tracer_provider.shutdown
OpenTelemetry.logger_provider.shutdown
```

Call `shutdown` on both providers before exit so the last batch is sent. For Rails, Rack, Sinatra and common clients add `opentelemetry-instrumentation-all` and call `c.use_all` inside `configure` (see the [OpenTelemetry Ruby docs](https://opentelemetry.io/docs/languages/ruby/)). The Talaria CLI has no Ruby stack yet, so set the environment yourself.

## Local stack

On a local Talaria stack, send to the local ingest with a key from a local project:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://127.0.0.1:8082/otlp"
```

A container reaches `127.0.0.1:8082` only with host networking (`--network host`); otherwise use the host's address.

## Verify

Checked on 15 December 2026 against a local stack (one span and one log arrived in Talaria) with `opentelemetry-sdk` 1.14.0, `opentelemetry-exporter-otlp` 0.37.1, `opentelemetry-logs-sdk` 0.8.1 and `opentelemetry-exporter-otlp-logs` 0.7.1 on Ruby 3.3.

Start the app and send one request. Open **Performance** in the [dashboard](https://one.newtalaria.com) and filter by `service.name` = `your-service`. Logs show under **Logs** once they are on in [project settings](/get-started/project-settings/). Nothing there? Run `talaria verify`, then check the [status codes](/guides/collectors/otlp/#limits-and-status-codes).
