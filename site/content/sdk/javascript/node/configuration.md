---
title: Node.js configuration
description: Init options for @newtalaria/node, including remote config and worker reset.
section: sdk
order: 51
---

## Options

<!-- generated:sdk-options sdk_js @newtalaria/node -->
| Option | Type | Default | Environment | Description |
| --- | --- | --- | --- | --- |
| `anonymousId` | `string` |  |  | Durable visitor id. Browser persists this in `localStorage`; Node generates per-process unless this is set. |
| `apiKey` | `string` |  | TALARIA_API_KEY | `tal_pk_…` in the browser, `tal_sk_…` on the server. Node also reads `TALARIA_API_KEY` when this is omitted. |
| `beforeSend` | `((event: BeforeSendEvent, hint: BeforeSendHint) => BeforeSendEvent \| null)` |  |  |  |
| `commitSha` | `string` |  | TALARIA_COMMIT_SHA |  |
| `disableDefaultIntegrations` | `boolean` |  |  | Disable process `uncaughtException` / `unhandledRejection` handlers. |
| `failedRequestIgnoreUrls` | `string[]` |  |  | Extra URL substrings that must never be traced (Talaria ingest URLs are always skipped). |
| `flushTimeoutMs` | `number` | `2000` |  | Longest `flush()` / `close()` waits for sends, in ms. Default 2000. |
| `ignoreErrors` | `(string \| RegExp)[]` |  |  |  |
| `loggers` | `Record&lt;string, LoggerPreset>` |  |  |  |
| `minLevel` | `SeverityLevel` |  |  |  |
| `release` | `string` |  | TALARIA_RELEASE |  |
| `remoteConfig` | `boolean` | `true` |  | Fetch the project policy (sampling, tracing, analytics). `false` skips the fetch and the SDK sends errors only. Default `true`. |
| `requestTimeoutMs` | `number` | `10000` |  | Abort a single ingest request after this many ms. Default 10000. |
| `scrubFields` | `string[]` | `[]` |  | Extra key names whose values are replaced with `[Filtered]` in tags, extra and breadcrumb data, on top of the built-in list (password, token, secret, authorization, cookie, card fields…). Case and separators are ignored and a key that ends with a name matches. Default `[]`. |
| `serviceName` | `string` |  | TALARIA_SERVICE_NAME | `service.name` on spans. Falls back to `TALARIA_SERVICE_NAME`, `OTEL_SERVICE_NAME`, then `node`. |
| `serviceVersion` | `string` |  | TALARIA_SERVICE_VERSION | `service.version` on events, analytics and spans. Falls back to `TALARIA_SERVICE_VERSION`, then the release. |
| `tags` | `Record&lt;string, string>` |  |  |  |
| `url` | `string` |  | TALARIA_URL | Ingest origin. When omitted, the SDK derives `https://ingest-&lt;cell>.newtalaria.com` from the API key. A `self` cell requires this or `TALARIA_URL`. |
| `userId` | `string` |  |  |  |

Generated from `sdk-options.json` in [newtalaria/talaria-js-sdk](https://github.com/newtalaria/talaria-js-sdk/blob/7999b0626a8ed6d9499241a64f2239d569a6eed2/sdk-options.json).
<!-- /generated:sdk-options -->

Use a secret `tal_sk_…` key in `TALARIA_API_KEY`. `remoteConfig: true` loads project policy from `GET /v1/sdk-config`. Leave `url` unset on Talaria Cloud. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

Call `Talaria.resetRequestState()` between jobs on a long-lived worker. A missing or invalid key disables Talaria instead of throwing.
