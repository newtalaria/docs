---
title: React
description: Install @newtalaria/react 0.7.0-dev.0, with an ErrorBoundary and React 19 error hooks.
section: sdk
order: 30
---

`@newtalaria/react` re-exports [`@newtalaria/browser`](/sdk/javascript/) and adds an `ErrorBoundary`, React 19 error hooks, a `Profiler`, and optional React Router instrumentation.

Building Next.js? Install [`@newtalaria/nextjs`](/sdk/javascript/nextjs/) instead.

## Prerequisites and versions

- React 18 or 19.
- Package: `@newtalaria/react` (it includes `@newtalaria/browser`), installed from the `dev` channel until GA.

## Install

```bash
npm install @newtalaria/react@dev
```

Until GA the JavaScript SDKs ship on the `dev` channel. `@dev` installs the newest dev build (`0.7.0-dev.N`), and `latest` stays on the 0.6 line. To pin a build, use the exact version, for example `@newtalaria/react@0.7.0-dev.3`.

## Initialise

```tsx
import { createRoot } from 'react-dom/client';
import { Talaria, ErrorBoundary, reactErrorHandler } from '@newtalaria/react';

Talaria.init({
  apiKey: 'tal_pk_prod_nz1_…',
});

const root = createRoot(document.getElementById('root')!, {
  onUncaughtError: reactErrorHandler(),
});

root.render(
  <ErrorBoundary fallback={<p>Something went wrong.</p>}>
    <App />
  </ErrorBoundary>,
);
```

The API key decides the environment.

## Check it worked

```ts
Talaria.captureException(new Error('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [troubleshooting](/sdk/javascript/troubleshooting/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/javascript/react/errors/)
- [Tracing](/sdk/javascript/react/tracing/)
- [Releases](/sdk/javascript/react/releases/)
- [Configuration](/sdk/javascript/react/configuration/): every init option, generated from the SDK.

`ErrorBoundary` captures render errors; router integration names navigation spans.

## Keys

Use a publishable `tal_pk_…` key: it is safe to ship in client code, and client SDKs refuse secret keys. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/javascript/react/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/javascript/react/configuration/), [errors](/sdk/javascript/react/errors/), and [tracing](/sdk/javascript/react/tracing/).
