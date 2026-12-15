---
title: Next.js configuration
description: Client and server init, withTalariaConfig, and environment variables.
section: sdk
order: 41
---

## Options

### Client (instrumentation-client.ts)

<!-- generated:sdk-options sdk_js @newtalaria/browser -->
| Option | Type | Default | Environment | Description |
| --- | --- | --- | --- | --- |
| `apiKey` | `string` | required | NEXT_PUBLIC_TALARIA_BROWSER_API_KEY or VITE_TALARIA_BROWSER_API_KEY (bundler-exposed) | Publishable key (`tal_pk_…`). Browser builds refuse `tal_sk_` and `tal_mon_`. |
| `beforeSend` | `((event: BeforeSendEvent, hint: BeforeSendHint) => BeforeSendEvent \| null)` |  |  | Return `null` to drop; otherwise return the (possibly mutated) event. Runs after `minLevel`. Event sampling follows the project policy document. |
| `blockSelector` | `string` |  |  | CSS selectors blocked from the DOM snapshot (plus `[data-talaria-mask]`). |
| `captureFailedRequests` | `boolean` | `true` |  | Promote matching HTTP fetch/XHR failures to Talaria events for first-party / allowlisted origins (not just replay breadcrumbs). Default `true`. |
| `captureNetworkErrors` | `boolean` | `true` |  | Promote fetch/XHR transport failures (no HTTP status) as events for first-party / allowlisted origins. Default `true`. AbortError is never promoted. Third-party failures stay as replay breadcrumbs unless their origin is allowlisted. |
| `captureRequestQueryParameters` | `boolean` | `false` |  | Keep query strings on network telemetry URLs (after sensitive-key redaction). Default `false`. |
| `commitSha` | `string` |  | TALARIA_COMMIT_SHA | Git commit SHA for the deployed build (full or abbreviated). Prefer pairing with `release` and a Talaria `createRelease` call in CI. |
| `disableDefaultIntegrations` | `boolean` |  |  | Disable automatic `window` / `unhandledrejection` handlers. |
| `failedRequestIgnoreUrls` | `string[]` |  |  | Extra URL substrings that must never be promoted (Talaria ingest URLs are always ignored). |
| `failedRequestStatusCodes` | `FailedRequestStatusCode[]` | `[[500, 599]]` |  | Status codes / ranges to promote. Default `[[500, 599]]`. Use `[[400, 599]]` for CMS admin (GridField/PJAX 404s). Only applies to first-party / allowlisted origins. |
| `ignoreErrors` | `(string \| RegExp)[]` | `known-noise` |  | Drop events whose message matches a string (substring) or RegExp. Merged with Talaria's default known-noise list. |
| `ignoreUrls` | `(string \| RegExp)[]` |  |  | Drop events when a stack frame URL matches. Secondary to `ignoreErrors`. |
| `inAppAllowUrls` | `(string \| RegExp)[]` |  |  | Path substrings or RegExps that force stack frames `inApp: true` (checked after built-in denies / denyUrls). |
| `inAppDenyUrls` | `(string \| RegExp)[]` |  |  | Path substrings or RegExps that force stack frames `inApp: false`. |
| `inAppOrigins` | `string[]` |  |  |  |
| `inlineStylesheet` | `boolean` | `false` |  | Embed accessible stylesheet rules into the snapshot (rrweb `inlineStylesheet`). Default `false` (smaller payloads; player re-fetches public CSS hrefs). Enable for auth-gated UIs (e.g. CMS admin) so same-origin CSS is captured while logged in. Cross-origin sheets without CORS still cannot be inlined. |
| `loggers` | `Record&lt;string, LoggerPreset>` |  |  | Named logger presets for `Talaria.logger('name')` / `Talaria.logger({ name, ... })`. |
| `maskAllInputs` | `boolean` | `true` |  | Passed to rrweb until a policy document replaces it. Default `true`. |
| `minLevel` | `SeverityLevel` | `'debug'` |  | Default / root minimum severity for unset scopes and direct client captures. Default `'debug'` (nothing filtered). Production recommendation: `'warning'`. |
| `networkErrorOrigins` | `string[]` |  |  | Extra origins whose failed requests may be promoted (exact origin strings). Same-origin is always eligible. Use `['*']` to promote all origins (not recommended). Example: `['https://api.stripe.com']`. Also controls which outbound fetches receive W3C `traceparent` when tracing is on. |
| `publicAnalytics` | `boolean` |  |  | Public pages opt into analytics when the project policy allows it. CMS and other private surfaces leave this unset. |
| `release` | `string` |  | TALARIA_RELEASE |  |
| `remoteConfig` | `boolean` | `true` |  | Fetch the project policy (sampling, tracing, analytics). `false` skips the fetch and the SDK sends errors only. Default `true`. |
| `replaysErrorAfterMs` | `number` | `15000` |  | How long to keep uploading after an error-sample hit (ms). - Default `15000` (~15s): cheap error clip, then finish and return to buffer mode. - `0`: Sentry-like — continue until the 5-minute max duration or page unload. |
| `scrubFields` | `string[]` | `[]` |  | Extra key names whose values are replaced with `[Filtered]` in tags, extra and breadcrumb data, on top of the built-in list (password, token, secret, authorization, cookie, card fields…). Case and separators are ignored and a key that ends with a name matches. Default `[]`. |
| `serviceName` | `string` | `browser` |  | `service.name` on events, analytics and spans (C09). Default `browser`. |
| `serviceVersion` | `string` | `the` |  | `service.version` on events, analytics and spans. Default: the release. |
| `tags` | `Record&lt;string, string>` |  |  | Tags merged into every captured event (per-call tags win on key conflict). |
| `url` | `string` |  | TALARIA_URL | Ingest origin override. When omitted, the SDK derives `https://ingest-&lt;cell>.newtalaria.com` from the `tal_pk_` key. |
| `userId` | `string` |  |  | Optional app user id attached to events / replay start. |

Generated from `sdk-options.json` in [newtalaria/talaria-js-sdk](https://github.com/newtalaria/talaria-js-sdk/blob/7999b0626a8ed6d9499241a64f2239d569a6eed2/sdk-options.json).
<!-- /generated:sdk-options -->

### Server (instrumentation.ts)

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

### Edge (talaria.edge.config.ts)

The edge SDK sends errors and messages only, so it takes fewer options.

<!-- generated:sdk-options sdk_js @newtalaria/nextjs/edge -->
| Option | Type | Default | Environment | Description |
| --- | --- | --- | --- | --- |
| `apiKey` | `string` |  | TALARIA_API_KEY | `tal_pk_…` in the browser, `tal_sk_…` on the server. Node also reads `TALARIA_API_KEY` when this is omitted. |
| `commitSha` | `string` |  | TALARIA_COMMIT_SHA |  |
| `release` | `string` |  | TALARIA_RELEASE |  |
| `scrubFields` | `string[]` | `[]` |  | Extra key names whose values are replaced with `[Filtered]` in tags, extra and breadcrumb data, on top of the built-in list (password, token, secret, authorization, cookie, card fields…). Case and separators are ignored and a key that ends with a name matches. Default `[]`. |
| `serviceName` | `string` |  | TALARIA_SERVICE_NAME | `service.name` on edge events. Falls back to `TALARIA_SERVICE_NAME`, then `OTEL_SERVICE_NAME`, then `edge`. |
| `serviceVersion` | `string` | `the` | TALARIA_SERVICE_VERSION | `service.version` on edge events. Default: the release. |
| `tags` | `Record&lt;string, string>` |  |  |  |
| `url` | `string` |  | TALARIA_URL | Ingest origin. When omitted, the SDK derives `https://ingest-&lt;cell>.newtalaria.com` from the API key. A `self` cell requires this or `TALARIA_URL`. |
| `userId` | `string` |  |  |  |

Generated from `sdk-options.json` in [newtalaria/talaria-js-sdk](https://github.com/newtalaria/talaria-js-sdk/blob/7999b0626a8ed6d9499241a64f2239d569a6eed2/sdk-options.json).
<!-- /generated:sdk-options -->

- Browser: `initClient` in `instrumentation-client.ts` with `NEXT_PUBLIC_TALARIA_BROWSER_API_KEY` (`tal_pk_…` only).
- Server: `initServer` in a file imported only from the Node `register()` branch, with `TALARIA_API_KEY` (`tal_sk_…`).
- `withTalariaConfig` wraps `next.config`. It tags the release and can upload maps when `TALARIA_RELEASE_KEY` is set.
- Leave `TALARIA_URL` / `NEXT_PUBLIC_TALARIA_URL` unset on Talaria Cloud.

See the [Next.js hub](/sdk/javascript/nextjs/).
