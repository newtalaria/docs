---
title: Laravel
description: "Install talaria/laravel 3.0.3. Do not call Talaria::init yourself."
section: sdk
order: 100
---

`talaria/laravel` **3.0.3** is the Laravel **10 / 11 / 12** adapter. PHP **8.1+**.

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

Leave `TALARIA_URL` empty on Talaria Cloud. `TALARIA_RELEASE` is optional; in GitHub Actions or GitLab the SDK sends `<ref>@<shortsha>` when it is unset.

HTML responses on the `web` middleware group load `@newtalaria/browser` from jsDelivr. The default script version is **0.6.0** (`TALARIA_BROWSER_SDK_VERSION`). The current published browser SDK is **0.6.1**; set the env var if you want that pin. Replay, heatmaps, and web vitals start only when the project allows them. Set `TALARIA_BROWSER=false` to skip the script. The injected key is `TALARIA_BROWSER_API_KEY` and must be a `tal_pk_` key. The server `tal_sk_` key is not injected.

## Verify

```php
\Talaria\Talaria::captureException(new \RuntimeException('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [fail-safe](/get-started/fail-safe/).

## Next

See [configuration](/sdk/laravel/configuration/), [errors](/sdk/laravel/errors/), and [tracing](/sdk/laravel/tracing/). For SiteHost logs, see the [SiteHost guide](/guides/collectors/sitehost/).
