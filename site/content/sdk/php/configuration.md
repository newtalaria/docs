---
title: PHP configuration
description: Init options, flags, and CI release defaults for talaria/talaria dev-main.
section: sdk
order: 91
---

## Options

<!-- generated:sdk-options sdk_php talaria/talaria -->
| Option | Type | Default | Environment | Description |
| --- | --- | --- | --- | --- |
| `apiKey` | `string` | required | TALARIA_API_KEY | Secret key (tal_sk_). The key decides the environment and the ingest host. Missing or invalid: Talaria is disabled with one warning. |
| `url` | `string` | `from the key` | TALARIA_URL | Ingest origin. Set it for the local stack or a self-hosted cell. |
| `release` | `string` | `CI commit, then none` | TALARIA_RELEASE | Release name, &lt;service>@&lt;sha7> by default from CI variables. |
| `commitSha` | `string` | `from CI` | TALARIA_COMMIT_SHA | Commit for the release when release is not set. |
| `serviceName` | `string` | `php` | TALARIA_SERVICE_NAME (then OTEL_SERVICE_NAME) | service.name on events, analytics and spans. |
| `serviceVersion` | `string` | `the release` | TALARIA_SERVICE_VERSION | service.version on events, analytics and spans. |
| `minLevel` | `string\|SeverityLevel` | `debug` |  | Lowest severity the SDK sends. |
| `loggers` | `array&lt;string, array{minLevel?, tags?}>` | `[]` |  | Named logger presets for Talaria::logger(name). |
| `tags` | `array&lt;string, string>` | `[]` |  | Tags on every event. |
| `beforeSend` | `callable\|null` |  |  | Change or drop (return null) an event before it is sent. Runs after the default scrubber. |
| `ignoreErrors` | `list&lt;string>` | `[]` |  | Drop events whose message matches. |
| `ignoreUrls` | `list&lt;string>` | `[]` |  | Drop events from matching request URLs. |
| `scrubFields` | `list&lt;string>` | `[]` |  | Extra key names whose values become [Filtered] in tags, extra and breadcrumbs, on top of the built-in list. Case and separators are ignored; a key that ends with a name matches. |
| `maxBatchSize` | `int` | `50` |  | Events per /v1/events request. |
| `flushIntervalMs` | `int` | `2000` |  | Longest an event waits before a partial batch is sent; 0 sends at shutdown or flush(). |
| `httpTimeoutSeconds` | `float` | `3.0` |  | Timeout for one ingest request (at least 0.5). |
| `defaultIntegrations` | `bool` | `true` |  | Install the error and shutdown handlers. |
| `userId` | `string\|null` |  |  | User id on every event. |
| `anonymousId` | `string\|null` |  |  | Visitor id for analytics. |
| `sessionId` | `string\|null` |  |  | Session id on every event. |

Generated from `sdk-options.json` in [newtalaria/talaria-php-sdk](https://github.com/newtalaria/talaria-php-sdk/blob/855d5d34072db36b3d4a6b0de3acb028263200cb/sdk-options.json).

The project policy controls `sampleRate`, `enableTracing`, `tracesSampleRate`, `enableAnalytics`; passing them in init has no effect.
<!-- /generated:sdk-options -->

Init takes `apiKey`, optional `release`, `minLevel`, and optional `url` / `TALARIA_URL`. Tracing and analytics follow [project settings](/get-started/project-settings/). Omit `release` in GitHub Actions or GitLab and the SDK sends `<ref>@<shortsha>`.

Requests use `Authorization: Bearer`. Batches are plain JSON (`{"events":[…]}`, `{"spans":[…]}`) with no `input` wrapper. Remote config is `GET /v1/sdk-config`. Discard reports go to `POST /v1/client-reports`.

```php
Talaria::flags()->setContext(userId: $userId);
$on = Talaria::flags()->boolVariation('new-checkout', false);
```

Evaluations are cached for the PHP request (or until TTL on long-lived workers). `POST /v1/flags/evaluate` accepts a `tal_pk_` or `tal_sk_` key. Call `loadDefinitions()` with a `tal_sk_` key that has `flags:read` for local evaluation.
