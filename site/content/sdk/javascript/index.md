---
title: JavaScript
description: Install @newtalaria/browser and send a first browser event.
section: sdk
order: 20
---

`@newtalaria/browser` is the official browser SDK. React, Next.js, and Node.js are [guides under this platform](/sdk/javascript/react/).

## Prerequisites and versions

- A browser app, built with a bundler (Vite, webpack, Next.js) or loaded with a script tag.
- Package: `@newtalaria/browser`, installed from the `dev` channel until GA.

## Install

```bash
npm install @newtalaria/browser@dev
```

Until GA the JavaScript SDKs ship on the `dev` channel. `@dev` installs the newest dev build (`0.7.0-dev.N`), and `latest` stays on the 0.6 line. To pin a build, use the exact version, for example `@newtalaria/browser@0.7.0-dev.3`.

## Initialise

```ts
import { Talaria } from '@newtalaria/browser';

Talaria.init({
  apiKey: 'tal_pk_prod_nz1_…',
  release: '1.4.2',
  minLevel: 'warning',
});
```

Use a **publishable** key in the browser. The API key decides the environment. Tracing, analytics, heatmaps, and session replay follow [project settings](/get-started/project-settings/). Leave `url` unset on Talaria Cloud. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## Check it worked

```ts
Talaria.captureException(new Error('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [troubleshooting](/sdk/javascript/troubleshooting/).

> [!NOTE]
> Testing with a headless browser (Puppeteer, Playwright, CI smoke tests)? Those browsers send a `HeadlessChrome` user agent, and the project's crawler-bot inbound filter drops their errors after ingest accepts them, so nothing appears in **Issues**. The setup status can still show `first_event` as done. Use a normal desktop user agent in the test, or check **Issues** from a normal browser. See [troubleshooting](/sdk/javascript/troubleshooting/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/javascript/errors/)
- [Logs](/sdk/javascript/logs/)
- [Tracing](/sdk/javascript/tracing/)
- [Metrics](/sdk/javascript/metrics/)
- [Releases](/sdk/javascript/releases/)
- [Configuration](/sdk/javascript/configuration/): every init option, generated from the SDK.

Session replay, heatmaps, Web Vitals and analytics switch on from [project settings](/get-started/project-settings/), not from init.

## Keys

Use a publishable `tal_pk_…` key: it is safe to ship in client code, and client SDKs refuse secret keys. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/javascript/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [fail-safe](/get-started/fail-safe/), [configuration](/sdk/javascript/configuration/), [errors](/sdk/javascript/errors/), and [tracing](/sdk/javascript/tracing/).
