---
title: Go
description: Send OpenTelemetry data from Go to Talaria over OTLP/HTTP.
section: guides
order: 90
---

Talaria does not ship a Go SDK. Go needs the OpenTelemetry SDK in application code. The Talaria recipe only writes environment variables.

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

Go needs the OpenTelemetry SDK in code. The OTLP/HTTP exporters read the `OTEL_EXPORTER_OTLP_*` environment above, so the code has no endpoint or key:

```bash
go get go.opentelemetry.io/otel go.opentelemetry.io/otel/sdk go.opentelemetry.io/otel/sdk/log   go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp   go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp   go.opentelemetry.io/contrib/bridges/otelslog
```

```go
package main

import (
	"context"
	"log"

	"go.opentelemetry.io/contrib/bridges/otelslog"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/log/global"
	sdklog "go.opentelemetry.io/otel/sdk/log"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
)

func main() {
	ctx := context.Background()

	// Both exporters read OTEL_EXPORTER_OTLP_ENDPOINT and OTEL_EXPORTER_OTLP_HEADERS.
	traceExp, err := otlptracehttp.New(ctx)
	if err != nil {
		log.Fatal(err)
	}
	tp := sdktrace.NewTracerProvider(sdktrace.WithBatcher(traceExp))
	otel.SetTracerProvider(tp)
	defer tp.Shutdown(ctx)

	logExp, err := otlploghttp.New(ctx)
	if err != nil {
		log.Fatal(err)
	}
	lp := sdklog.NewLoggerProvider(sdklog.WithProcessor(sdklog.NewBatchProcessor(logExp)))
	global.SetLoggerProvider(lp)
	defer lp.Shutdown(ctx)

	logger := otelslog.NewLogger("guide")
	ctx, span := otel.Tracer("guide").Start(ctx, "otel-guide-check")
	logger.WarnContext(ctx, "otel guide go log")
	span.End()
}
```

Shut the providers down before exit, or the last batch is lost. For HTTP servers add `otelhttp` from the [OpenTelemetry Go getting started guide](https://opentelemetry.io/docs/languages/go/getting-started/). `talaria init --stack go` writes the `OTEL_*` block and does not edit Go source.

## Local stack

On a local Talaria stack, send to the local ingest with a key from a local project:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://127.0.0.1:8082/otlp"
```

A container reaches `127.0.0.1:8082` only with host networking (`--network host`); otherwise use the host's address.

## Verify

Checked on 15 December 2026 against a local stack (one span and one log arrived in Talaria) with `go.opentelemetry.io/otel` v1.48.0.

Start the app and send one request. Open **Performance** in the [dashboard](https://one.newtalaria.com) and filter by `service.name` = `your-service`. Logs show under **Logs** once they are on in [project settings](/get-started/project-settings/). Nothing there? Run `talaria verify`, then check the [status codes](/guides/collectors/otlp/#limits-and-status-codes).
