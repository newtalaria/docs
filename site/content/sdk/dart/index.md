---
title: Dart
description: Install talaria 0.4.2 and initialise with a server key.
section: sdk
order: 60
---

`talaria` **0.4.2** is the official Dart SDK. Flutter apps should use [`talaria_flutter`](/sdk/flutter/). Serverpod 4 servers should add [`talaria_serverpod`](/sdk/serverpod/).

## Prerequisites and versions

- Dart 3.5 or newer on the Dart VM (servers, CLIs). Flutter apps use [`talaria_flutter`](/sdk/flutter/).
- Package: `talaria` from pub.dev (pub.dev has no dev channel, so the newest patch is the current build).

## Install

```yaml
dependencies:
  talaria: ^0.4.2
```

## Initialise

```dart
import 'dart:io';

import 'package:talaria/talaria.dart';

Future<void> main() async {
  await Talaria.init(TalariaOptions(
    apiKey: Platform.environment['TALARIA_API_KEY'] ?? '',
    release: '1.4.2',
    minLevel: SeverityLevel.warning,
  ));
  // Start your app here.
}
```

Use a secret `tal_sk_…` key (`TALARIA_API_KEY`) on the Dart VM. The key's cell selects `https://ingest-<cell>.newtalaria.com` unless `url` or `TALARIA_URL` is set. A `self` cell without one of those disables Talaria.

Init never throws.

## Check it worked

```dart
await Talaria.captureException(Exception('Talaria test error'), stackTrace: StackTrace.current);
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

In a script, CLI or job that ends by itself, call `await Talaria.close();` before `main` returns. It flushes what is queued and stops the SDK's timers; without it the process keeps running.

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/dart/errors/)
- [Logs](/sdk/dart/logs/)
- [Tracing](/sdk/dart/tracing/)
- [Metrics](/sdk/dart/metrics/)
- [Releases](/sdk/dart/releases/)
- [Configuration](/sdk/dart/configuration/): every init option, generated from the SDK.

`Talaria.checkIn` and `Talaria.withMonitor` report cron and job check-ins.

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/dart/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [fail-safe](/get-started/fail-safe/), [configuration](/sdk/dart/configuration/), [errors](/sdk/dart/errors/), and [tracing](/sdk/dart/tracing/).
