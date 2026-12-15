---
title: .NET
description: Send OpenTelemetry data from .NET to Talaria over OTLP/HTTP.
section: guides
order: 100
---

Talaria does not ship a .NET SDK. Use the upstream OpenTelemetry .NET exporter or auto-instrumentation, over OTLP/HTTP.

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

Manual instrumentation:

```bash
dotnet add package OpenTelemetry.Extensions.Hosting
dotnet add package OpenTelemetry.Exporter.OpenTelemetryProtocol
```

`AddOtlpExporter()` reads the `OTEL_EXPORTER_OTLP_*` environment above. A console app with one span and one log:

```csharp
using System.Diagnostics;
using Microsoft.Extensions.Logging;
using OpenTelemetry;
using OpenTelemetry.Logs;
using OpenTelemetry.Trace;

var source = new ActivitySource("guide");

// AddOtlpExporter reads OTEL_EXPORTER_OTLP_ENDPOINT, _PROTOCOL and _HEADERS.
using var tracerProvider = Sdk.CreateTracerProviderBuilder()
    .AddSource("guide")
    .AddOtlpExporter()
    .Build();

using var loggerFactory = LoggerFactory.Create(builder =>
    builder.AddOpenTelemetry(o => o.AddOtlpExporter()));
var logger = loggerFactory.CreateLogger("guide");

using (var activity = source.StartActivity("otel-guide-check"))
{
    logger.LogWarning("otel guide dotnet log");
}
```

Dispose the providers before exit so the last batch is sent. In ASP.NET Core use `builder.Services.AddOpenTelemetry()` with `.WithTracing(t => t.AddAspNetCoreInstrumentation().AddOtlpExporter())` and `builder.Logging.AddOpenTelemetry(o => o.AddOtlpExporter())`. Auto-instrumentation sets `OTEL_DOTNET_AUTO_*` from the [upstream install script](https://opentelemetry.io/docs/zero-code/dotnet/). `talaria init --stack dotnet` writes the Talaria `OTEL_*` environment only. It does not pin a package version and does not run the install script.

## Local stack

On a local Talaria stack, send to the local ingest with a key from a local project:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://127.0.0.1:8082/otlp"
```

A container reaches `127.0.0.1:8082` only with host networking (`--network host`); otherwise use the host's address.

## Verify

Checked on 15 December 2026 against a local stack (one span and one log arrived in Talaria) with `OpenTelemetry` 1.22.0 on .NET 8.

Start the app and send one request. Open **Performance** in the [dashboard](https://one.newtalaria.com) and filter by `service.name` = `your-service`. Logs show under **Logs** once they are on in [project settings](/get-started/project-settings/). Nothing there? Run `talaria verify`, then check the [status codes](/guides/collectors/otlp/#limits-and-status-codes).
