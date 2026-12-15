---
title: Flutter
description: Install talaria_flutter 0.3.2 and bootstrap with a publishable key.
section: sdk
order: 70
---

`talaria_flutter` **0.3.2** re-exports [`talaria`](/sdk/dart/). Flutter init accepts only a publishable `tal_pk_…` key, from `--dart-define=TALARIA_BROWSER_API_KEY`. A `tal_sk_` or `tal_mon_` key disables Talaria with one warning. The app still runs, and no error hooks are installed.

## Prerequisites and versions

- Flutter 3.24 or newer (Dart 3.5).
- Package: `talaria_flutter` from pub.dev. It includes `talaria`.

## Install

```yaml
dependencies:
  talaria_flutter: ^0.3.2
```

## Initialise

```dart
import 'package:flutter/material.dart';
import 'package:talaria_flutter/talaria_flutter.dart';

Future<void> main() async {
  await TalariaFlutter.runZonedApp(
    TalariaOptions(
      apiKey: const String.fromEnvironment('TALARIA_BROWSER_API_KEY'),
      minLevel: SeverityLevel.warning,
    ),
    const MyApp(),
  );
}
```

Pass `TalariaNavigatorObserver` on `MaterialApp`. Leave `url` unset to use `https://ingest-<cell>.newtalaria.com`. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. On Flutter web there is no process environment, so pass the URL the same way as the key: `url: const String.fromEnvironment('TALARIA_URL')` in `TalariaOptions`, with `--dart-define=TALARIA_URL=http://127.0.0.1:8082` on `flutter run` or `flutter build web`.

## Check it worked

```dart
await Talaria.captureException(Exception('Talaria test error'), stackTrace: StackTrace.current);
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [troubleshooting](/sdk/flutter/troubleshooting/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/flutter/errors/)
- [Logs](/sdk/flutter/logs/)
- [Tracing](/sdk/flutter/tracing/)
- [Metrics](/sdk/flutter/metrics/)
- [Releases](/sdk/flutter/releases/)
- [Configuration](/sdk/flutter/configuration/): every init option, generated from the SDK.

Navigation spans come from the navigator observer; app lifecycle and sessions are recorded automatically.

Offline: events that cannot reach Talaria are kept on the device (the newest 100, up to 24 hours) and sent on the next successful send, including after a restart. Set `offlineBufferSize` to change the count, or `0` to turn it off.

## Keys

Use a publishable `tal_pk_…` key: it is safe to ship in client code, and client SDKs refuse secret keys. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/flutter/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/flutter/configuration/), [errors](/sdk/flutter/errors/), [tracing](/sdk/flutter/tracing/), [navigation](/sdk/flutter/navigation/), and [troubleshooting](/sdk/flutter/troubleshooting/).
