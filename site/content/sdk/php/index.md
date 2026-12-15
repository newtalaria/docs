---
title: PHP
description: Install talaria/talaria and initialise with a secret key.
section: sdk
order: 90
---

`talaria/talaria` is the official PHP SDK. PHP **8.1+**. Building Silverstripe? Install [`talaria/silverstripe`](/sdk/silverstripe/). Building Laravel? Install [`talaria/laravel`](/sdk/laravel/).

## Prerequisites and versions

- PHP 8.1 or newer with Composer.
- Package: `talaria/talaria` from `dev-main` until GA. Laravel and Silverstripe have their own packages.

## Install

```bash
composer require talaria/talaria:dev-main
```

Until GA the PHP SDK installs from `dev-main`. Name `talaria/talaria:dev-main` as well as the adapter: Composer ignores a dependency's own `dev-main` flag, so the project root has to require both. `dev-main` moves with every push; use `dev-main#<sha>` for a reproducible build. The stable 3.x tags stay available.

## Initialise

```php
use Talaria\Talaria;

Talaria::init([
    'apiKey' => getenv('TALARIA_API_KEY'),
    'release' => getenv('TALARIA_RELEASE') ?: null,
    'minLevel' => 'warning',
]);
```

`TALARIA_API_KEY` is a secret `tal_sk_<env>_<cell>_…` key. A missing or bad key never throws: Talaria is disabled, every call is a no-op, and one warning is logged (at most the first eight key characters). A publishable `tal_pk_` key logs one warning: ingest and `POST /v1/flags/evaluate` work, but monitors, releases, and `GET /v1/flags` need a secret key.

Leave `url` unset and the SDK sends to `https://ingest-<cell>.newtalaria.com` from the key. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## Check it worked

```php
\Talaria\Talaria::captureException(new \RuntimeException('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/php/errors/)
- [Logs](/sdk/php/logs/)
- [Tracing](/sdk/php/tracing/)
- [Metrics](/sdk/php/metrics/)
- [Releases](/sdk/php/releases/)
- [Configuration](/sdk/php/configuration/): every init option, generated from the SDK.

`Talaria::monitor()` reports cron and job check-ins.

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/php/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/php/configuration/), [errors](/sdk/php/errors/), and [tracing](/sdk/php/tracing/). For container logs on SiteHost, also follow the [SiteHost guide](/guides/collectors/sitehost/).
