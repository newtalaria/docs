---
title: JavaScript configuration
description: Init options for @newtalaria/browser. Project settings control tracing and analytics.
section: sdk
order: 21
---

## Options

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

`Talaria.init` takes a publishable `apiKey`, optional `release`, and optional `minLevel`. Leave `url` unset on Talaria Cloud; the SDK sends to `https://ingest-<cell>.newtalaria.com` from the key. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

Remote config (`GET /v1/sdk-config`) applies project policy for tracing, analytics, replay, and sample rates. Do not pass `environment` in init.

Requests use `Authorization: Bearer`. A disabled client (bad key, wrong kind) is a no-op — see [fail-safe](/get-started/fail-safe/).

Related: [JavaScript](/sdk/javascript/), [Next.js source maps](/sdk/javascript/nextjs/).
