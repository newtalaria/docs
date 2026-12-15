---
title: Flutter configuration
description: Publishable-key init, dart-define, and heatmap privacy.
section: sdk
order: 71
---

## Options

<!-- generated:sdk-options sdk_dart talaria -->
| Option | Type | Default | Environment | Description |
| --- | --- | --- | --- | --- |
| `apiKey` | `String` | required | TALARIA_API_KEY (server); --dart-define=TALARIA_BROWSER_API_KEY (Flutter) | tal_sk_ on servers, tal_pk_ in Flutter apps. The key decides the environment and the ingest host. Missing or invalid: Talaria is disabled with one warning. |
| `url` | `String?` | `from the key` | TALARIA_URL (env or --dart-define) | Ingest origin. Set it for the local stack or a self-hosted cell. |
| `release` | `String?` | `CI commit, then none` | TALARIA_RELEASE | Release name, &lt;service>@&lt;sha7> by default from CI variables. |
| `commitSha` | `String?` | `from CI` | TALARIA_COMMIT_SHA | Commit for the release when release is not set. |
| `serviceName` | `String?` | `dart or flutter` | TALARIA_SERVICE_NAME (then OTEL_SERVICE_NAME) | service.name on events, analytics and spans. |
| `serviceVersion` | `String?` | `the release` | TALARIA_SERVICE_VERSION | service.version on events, analytics and spans. |
| `minLevel` | `SeverityLevel or String` | `debug` |  | Lowest severity the SDK sends. |
| `loggers` | `Map&lt;String, LoggerPreset>` | `{}` |  | Named logger presets for Talaria.logger(name). |
| `tags` | `Map&lt;String, String>` | `{}` |  | Tags on every event. |
| `beforeSend` | `BeforeSendCallback?` |  |  | Change or drop (return null) an event before it is sent. Runs after the default scrubber. |
| `ignoreErrors` | `List&lt;Pattern>` | `[]` |  | Drop events whose message matches. |
| `ignoreUrls` | `List&lt;Pattern>` | `[]` |  | Drop events from matching URLs. |
| `maxBatchSize` | `int` | `50` |  | Events per /v1/events request. |
| `flushIntervalMs` | `int` | `2000` |  | Longest an event waits before a partial batch is sent; 0 starts no timers (flush() sends). |
| `httpTimeoutSeconds` | `double` | `3.0` |  | Timeout for one ingest request (at least 0.5). |
| `defaultIntegrations` | `bool` | `true` |  | Install the zone and isolate error hooks. |
| `userId` | `String?` |  |  | User id on every event. |
| `storage` | `TalariaStorage?` | `memory` |  | Where the anonymous id and consent live; talaria_flutter passes SharedPreferences storage. |
| `scrubFields` | `List&lt;String>` | `[]` |  | Extra key names whose values become [Filtered] in tags, extra and breadcrumbs, on top of the built-in list. Case and separators are ignored; a key that ends with a name matches. |
| `offlineBufferSize` | `int?` | `off (Flutter: 100)` |  | Events kept in storage while the device is offline and sent on the next successful flush (at most 24 hours old). talaria_flutter turns it on with SharedPreferences storage. |

Generated from `sdk-options.json` in [dunatron/talaria-dart-sdk](https://github.com/dunatron/talaria-dart-sdk/blob/0d505a167970759ea0c55c24fec6fae4ea784dd8/sdk-options.json).
<!-- /generated:sdk-options -->

Pass the publishable key with `--dart-define=TALARIA_BROWSER_API_KEY=tal_pk_…`. Init options match the [Dart core](/sdk/dart/configuration/) (`release`, `minLevel`, `url`). Tracing, analytics, and heatmaps follow [project settings](/get-started/project-settings/).

Wrap the app once to enable screen heatmaps when the project allows them:

```dart
TalariaScreenCapture(
  child: MaterialApp(
    navigatorObservers: [TalariaNavigatorObserver()],
    home: const HomePage(),
  ),
)
```

Continuous capture is taps and scroll depth only (no periodic screenshots). Password fields are covered. `TalariaHeatmapPrivacy`, `TalariaMask`, and `TalariaUnmask` control what is stored. `TalariaHeatmapAnchor` or `Semantics(identifier: …)` give a control a stable id. Typed field values are not stored.

On Flutter Web, capture uses the same API (CanvasKit / Skwasm). There is no DOM snapshot path.
