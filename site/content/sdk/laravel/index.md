---
title: Laravel
description: "Install talaria/laravel from dev-main. Do not call Talaria::init yourself."
section: sdk
order: 100
---

`talaria/laravel` is the Laravel **10 / 11 / 12 / 13** adapter. PHP **8.1+**.

## Prerequisites and versions

- Laravel 10, 11, 12 or 13 on PHP 8.1 or newer.
- Package: `talaria/laravel` from `dev-main` until GA. It requires `talaria/talaria`.

## Install

```bash
composer require talaria/laravel:dev-main talaria/talaria:dev-main
```

Until GA the PHP SDK installs from `dev-main`. Name `talaria/talaria:dev-main` as well as the adapter: Composer ignores a dependency's own `dev-main` flag, so the project root has to require both. `dev-main` moves with every push; use `dev-main#<sha>` for a reproducible build. The stable 3.x tags stay available.

## Initialise

```env
TALARIA_API_KEY=tal_sk_prod_nz1_…
TALARIA_BROWSER_API_KEY=tal_pk_prod_nz1_…
TALARIA_RELEASE=1.4.2
```

Do **not** call `Talaria::init()` yourself. The service provider initialises the client. A missing or malformed key never breaks the app: the client is disabled and one warning goes to the Laravel log.

`composer require` runs `php artisan package:discover`, which boots the app. If you add the package before you put `TALARIA_API_KEY` in `.env`, that step logs `[Talaria] No API key is set (TALARIA_API_KEY). Talaria is disabled.` You can ignore it; once the key is in `.env`, later requests send normally.

Leave `TALARIA_URL` empty on Talaria Cloud. `TALARIA_RELEASE` is optional; in GitHub Actions or GitLab the SDK sends `<ref>@<shortsha>` when it is unset. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

HTML responses on the `web` middleware group load `@newtalaria/browser` from jsDelivr. The default script version is **0.6.0** (`TALARIA_BROWSER_SDK_VERSION`). That default is the stable browser SDK line; npm `latest` is **0.6.1**. Until GA the browser SDK also ships on the `dev` channel (`@newtalaria/browser@dev`, `0.7.0-dev.N`); set `TALARIA_BROWSER_SDK_VERSION` to pin 0.6.1 or a dev build. Replay, heatmaps, and web vitals start only when the project allows them. Set `TALARIA_BROWSER=false` to skip the script. The injected key is `TALARIA_BROWSER_API_KEY` and must be a `tal_pk_` key. The server `tal_sk_` key is not injected.

## Check it worked

```php
\Talaria\Talaria::captureException(new \RuntimeException('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/laravel/errors/)
- [Logs](/sdk/laravel/logs/)
- [Tracing](/sdk/laravel/tracing/)
- [Metrics](/sdk/laravel/metrics/)
- [Releases](/sdk/laravel/releases/)
- [Configuration](/sdk/laravel/configuration/): every init option, generated from the SDK.

Queue, HTTP client, database and Octane integrations are on by default.

Feature flags: `Talaria::flags()->boolVariation('checkout-v2', false)` on the facade. To filter more fields than the built-in scrubber (passwords, tokens, secrets, cookies, card fields), set `TALARIA_SCRUB_FIELDS=customer_ref,ird_number` (or `scrub_fields` in `config/talaria.php`).

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/laravel/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/laravel/configuration/), [errors](/sdk/laravel/errors/), and [tracing](/sdk/laravel/tracing/). For SiteHost logs, see the [SiteHost guide](/guides/collectors/sitehost/).
