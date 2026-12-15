---
title: Serverpod
description: Install talaria_serverpod 0.3.4 and wire the database interceptor.
section: sdk
order: 80
---

`talaria_serverpod` **0.3.4** is the Serverpod 4 adapter. It re-exports the core API. Add both `talaria` **^0.4.2** and `talaria_serverpod` **^0.3.4**. The package requires Serverpod **^4.1.0** (0.3.3 is compatible with 4.1.2).

## Prerequisites and versions

- Serverpod 4 on Dart 3.5 or newer.
- Package: `talaria_serverpod` from pub.dev. It includes `talaria`.

## Install

```yaml
dependencies:
  talaria: ^0.4.2
  talaria_serverpod: ^0.3.4
  serverpod: ^4.1.0
```

## Initialise

Edit the `Serverpod(...)` call in the generated `lib/server.dart` (Serverpod 4.2 shown; keep any arguments your template already passes). Pass `databaseInterceptor` to the `Serverpod` constructor — Serverpod does not allow swapping it later. `interceptDatabase` is a no-op until `TalariaServerpod.init` and until tracing is on.

```dart
final pod = Serverpod(
  args,
  databaseInterceptor: TalariaServerpod.interceptDatabase,
  experimentalFeatures: ExperimentalFeatures(
    diagnosticEventHandlers: [
      AsEventHandler<ExceptionEvent>((event, {required space, required context}) {
        TalariaServerpod.handleExceptionEvent(event);
      }),
    ],
  ),
);

await TalariaServerpod.init(TalariaOptions(
  apiKey: 'tal_sk_prod_nz1_…',
  release: '1.2.3',
  minLevel: SeverityLevel.warning,
  serviceName: 'my_api',
));

TalariaServerpod.attach(pod);
await pod.start();
```

Use a secret key. Init never throws: a disabled client skips the outbound HTTP patch, `attach` adds no middleware, and hooks pass through.

## Check it worked

```dart
await Talaria.captureException(Exception('Talaria test error'), stackTrace: StackTrace.current);
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/serverpod/errors/)
- [Logs](/sdk/serverpod/logs/)
- [Tracing](/sdk/serverpod/tracing/)
- [Metrics](/sdk/serverpod/metrics/)
- [Releases](/sdk/serverpod/releases/)
- [Configuration](/sdk/serverpod/configuration/): every init option, generated from the SDK.

Endpoint calls become spans. For a FutureCall or cron job, wrap the work in `Talaria.withMonitor`: it reports `in_progress`, then `ok` or `error`, and rethrows.

```dart
class NightlyReport extends FutureCall {
  @override
  Future<void> invoke(Session session, SerializableModel? object) =>
      Talaria.withMonitor('nightly-report', () => buildReport(session));
}
```

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/serverpod/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/serverpod/configuration/), [errors](/sdk/serverpod/errors/), and [tracing](/sdk/serverpod/tracing/).
