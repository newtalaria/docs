---
title: Silverstripe
description: Install talaria/silverstripe 3.0.3 and flush. Optional SiteHost installer.
section: sdk
order: 110
---

`talaria/silverstripe` **3.0.3** supports Silverstripe **4.13+, 5, and 6**. PHP **8.1+**.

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

Leave `TALARIA_URL` empty on Talaria Cloud. Tracing and analytics follow [project settings](/get-started/project-settings/).

## Verify

```php
\Talaria\Talaria::captureException(new \RuntimeException('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## SiteHost

`vendor/bin/talaria-sitehost install` reads `talaria/sitehost/monitors.json` and reconciles one crontab block and the supervisord probe. The SiteHost deploy action runs this command and also installs the log collector. Full steps: [SiteHost containers](/guides/collectors/sitehost/).

## Next

See [configuration](/sdk/silverstripe/configuration/), [errors](/sdk/silverstripe/errors/), and [tracing](/sdk/silverstripe/tracing/).
