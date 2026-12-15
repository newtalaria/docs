---
title: Silverstripe
description: Install talaria/silverstripe and flush. Optional SiteHost installer.
section: sdk
order: 110
---

`talaria/silverstripe` supports Silverstripe **4.13+, 5, and 6**. PHP **8.1+**.

## Prerequisites and versions

- Silverstripe 5 or 6 (4.13 still installs) on PHP 8.1 or newer.
- Package: `talaria/silverstripe` from `dev-main` until GA. It requires `talaria/talaria`.

## Install

```bash
composer require talaria/silverstripe:dev-main talaria/talaria:dev-main
```

Until GA the PHP SDK installs from `dev-main`. Name `talaria/talaria:dev-main` as well as the adapter: Composer ignores a dependency's own `dev-main` flag, so the project root has to require both. `dev-main` moves with every push; use `dev-main#<sha>` for a reproducible build. The stable 3.x tags stay available.

## Initialise

Add to `.env`:

```env
TALARIA_API_KEY="tal_sk_prod_nz1_…"
# TALARIA_BROWSER_API_KEY="tal_pk_prod_nz1_…"
```

```bash
vendor/bin/sake dev/build flush=1
```

Leave `TALARIA_URL` empty on Talaria Cloud. Tracing and analytics follow [project settings](/get-started/project-settings/). On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## Check it worked

```php
\Talaria\Talaria::captureException(new \RuntimeException('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## SiteHost

`vendor/bin/talaria-sitehost install` reads `talaria/sitehost/monitors.json` and reconciles one crontab block and the supervisord probe. The SiteHost deploy action runs this command and also installs the log collector. Full steps: [SiteHost containers](/guides/collectors/sitehost/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/silverstripe/errors/)
- [Logs](/sdk/silverstripe/logs/)
- [Tracing](/sdk/silverstripe/tracing/)
- [Metrics](/sdk/silverstripe/metrics/)
- [Releases](/sdk/silverstripe/releases/)
- [Configuration](/sdk/silverstripe/configuration/): every init option, generated from the SDK.

Database, queued-job and request tracing, and opt-in frontend RUM.

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/silverstripe/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/silverstripe/configuration/), [errors](/sdk/silverstripe/errors/), and [tracing](/sdk/silverstripe/tracing/).
