---
title: Python
description: Send OpenTelemetry data from Python to Talaria over OTLP/HTTP.
section: guides
order: 60
---

Talaria does not ship a Python SDK. Use the upstream OpenTelemetry Python distro and export OTLP/HTTP to your project's ingest URL.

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

A new key does not get `logs:write` by default: the default key is publishable, and a secret key created with the default scopes cannot send logs either. Without `logs:write`, traces still arrive but logs are dropped, and because errors from Python arrive as logs, no issue appears and the app prints no error. To add the scope, open the project's client keys in the dashboard and create a key: either choose the **OpenTelemetry Collector** type, which mints a secret key with `logs:write`, `metrics:write` and `spans:write`, or set **Type** to **Secret key** and tick **Allow OTLP logs (logs:write)**. Put that key in `TALARIA_API_KEY`. See [environments and API keys](/get-started/environments-and-api-keys/).

## Install and run

Install the distro and exporter, then start the app under the instrumenter:

```bash
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
opentelemetry-instrument python app.py
```

`opentelemetry-bootstrap` installs `opentelemetry-instrumentation-logging`, which sends standard `logging` records as OTel logs. Leave `OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED` unset: current distros ignore it, and with it set no logs arrived in our check.

A minimal app with one span, one log and one error:

```python
import logging
from opentelemetry import trace

log = logging.getLogger("guide")
tracer = trace.get_tracer("guide")
with tracer.start_as_current_span("otel-guide-check"):
    log.warning("otel guide python log")
    try:
        raise RuntimeError("otel guide python error")
    except RuntimeError:
        log.exception("otel guide python error")
```

There is no capture call. An ERROR log that carries an exception (`log.exception(...)` inside `except`) becomes an issue under **Issues**; plain logs stay under **Logs**.

`talaria init --stack python` writes the environment and prints `opentelemetry-instrument python app.py` as the next command. It does not pin a distro version for you.

## Local stack

On a local Talaria stack, send to the local ingest with a key from a local project:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://127.0.0.1:8082/otlp"
```

A container reaches `127.0.0.1:8082` only with host networking (`--network host`); otherwise use the host's address.

## Verify

Checked on 15 December 2026 against a local stack (one span, one log and one issue arrived in Talaria, the issue about 12 s after the key was created) with `opentelemetry-distro` 0.67b1 (SDK 1.46.1).

Start the app and send one request. Open **Performance** in the [dashboard](https://one.newtalaria.com) and filter by `service.name` = `your-service`. Logs show under **Logs** once they are on in [project settings](/get-started/project-settings/). Nothing there? Run `talaria verify`, then check the [status codes](/guides/collectors/otlp/#limits-and-status-codes).
