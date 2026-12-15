---
title: Quickstart
description: Send a first event into Talaria with an official SDK, the CLI, or an agent.
section: get-started
order: 20
---

Pick one path. Each ends with an event (or a log, or a span) in the [dashboard](https://one.newtalaria.com).

## 1. Official SDK

Install the package for your stack from the [SDK hub](/sdk/), initialise with a project key, and trigger an error or a log.

- Browser, React, Next.js, and Node.js use the `@newtalaria/*` packages from the `dev` channel until GA (`@dev`, currently **0.7.0-dev.0**). npm `latest` stays on **0.6.1**.
- Dart is `talaria` **0.4.2**. Flutter is `talaria_flutter` **0.3.2** (publishable key only). Serverpod is `talaria_serverpod` **0.3.4**.
- PHP is `talaria/talaria`, installed from `dev-main` until GA. Laravel and Silverstripe are the `talaria/laravel` and `talaria/silverstripe` adapters, also from `dev-main`. The latest stable tag is **3.1.1**.

The API key decides the environment and, on Talaria Cloud, the ingest host. Leave `url` / `TALARIA_URL` unset unless you are self-hosting or the key's cell is `self`. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## 2. CLI

Install the CLI from [get.newtalaria.com/cli](https://get.newtalaria.com/cli), then run `talaria init` in your app. Official OpenTelemetry stacks (Python, FastAPI, Java, Go, .NET, or an existing OTel exporter) get the `OTEL_*` block described in the [collector guides](/guides/collectors/).

```bash
curl -fsSL https://get.newtalaria.com/cli | sh
talaria login
talaria init
```

`talaria login` prints a short code and opens the approval page in your browser; approve it there. The CLI never asks for a password. `talaria init` shows a diff of the files it will change, then writes a project key to `.env` (never printed). Node projects can be ESM or CommonJS.

`talaria verify` probes ingest, or starts the app and waits for the first event. After the first event, set up [an alert rule](/guides/alerts/), a [status page](/guides/status-pages/), and an [on-call schedule](/guides/on-call-and-incidents/).

## 3. Agent

Point Cursor, Claude Code, VS Code, or another Streamable HTTP client at the hosted MCP, or run `talaria mcp serve` over stdio. See [MCP and agents](/agents/).

## What you should see

Open the project in the dashboard. A test error from `captureException` appears as an issue. A collector log or an OTLP span appears under logs or performance once those signals are enabled in [project settings](/get-started/project-settings/).
