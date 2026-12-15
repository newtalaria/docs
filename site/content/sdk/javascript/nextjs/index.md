---
title: Next.js
description: Install @newtalaria/nextjs with disjoint client and server entrypoints.
section: sdk
order: 40
---

`@newtalaria/nextjs` supports Next.js 14–16. Install this package only — it pulls React (client) and Node (server).

## Prerequisites and versions

- Next.js 14, 15 or 16 (App Router or Pages Router) and React 18 or 19.
- Package: `@newtalaria/nextjs` only. It pulls the React client and the Node server SDKs.

## Install

```bash
npm install @newtalaria/nextjs@dev
```

Until GA the JavaScript SDKs ship on the `dev` channel. `@dev` installs the newest dev build (`0.7.0-dev.N`), and `latest` stays on the 0.6 line. To pin a build, use the exact version, for example `@newtalaria/nextjs@0.7.0-dev.3`.

## Initialise

Use **disjoint entrypoints** so the App Router never bundles Node `http` into the client:

```ts
// instrumentation-client.ts
import { initClient } from '@newtalaria/nextjs/client';

initClient({
  url: process.env.NEXT_PUBLIC_TALARIA_URL,
  apiKey: process.env.NEXT_PUBLIC_TALARIA_BROWSER_API_KEY!, // tal_pk_ only
});
```

```ts
// talaria.server.config.ts
import { initServer } from '@newtalaria/nextjs/server';

initServer({
  url: process.env.TALARIA_URL,
  apiKey: process.env.TALARIA_API_KEY!, // tal_sk_…
});
```

```ts
// talaria.edge.config.ts
import { Talaria } from '@newtalaria/nextjs/edge';

Talaria.init({
  apiKey: process.env.TALARIA_API_KEY!, // tal_sk_…
});
```

```ts
// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./talaria.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./talaria.edge.config');
  }
}

export { captureRequestError as onRequestError } from '@newtalaria/nextjs/server';
```

```ts
// next.config.ts
import { withTalariaConfig } from '@newtalaria/nextjs/config';

export default withTalariaConfig({
  // your config
});
```

Leave `url` / `TALARIA_URL` unset on Talaria Cloud. The browser key must be `tal_pk_…`. The server key must be `tal_sk_…`. The API key decides the environment. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## Check it worked

`@newtalaria/nextjs/client` runs in the browser, so call it from client code: a Client Component (`'use client'`), for example inside `useEffect`, or a browser click handler. It does not run in a Server Component, a Route Handler or a Server Action.

```tsx
// app/talaria-test.tsx
'use client';
import { useEffect } from 'react';
import { Talaria } from '@newtalaria/nextjs/client';

export default function TalariaTest() {
  useEffect(() => {
    Talaria.captureException(new Error('Talaria test error'));
  }, []);
  return null;
}
```

Render `<TalariaTest />` from a page, load that page once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [troubleshooting](/sdk/javascript/troubleshooting/).

> [!NOTE]
> Testing with a headless browser (Puppeteer, Playwright, CI smoke tests)? Those browsers send a `HeadlessChrome` user agent, and the project's crawler-bot inbound filter drops their errors after ingest accepts them, so nothing appears in **Issues**. The setup status can still show `first_event` as done. Use a normal desktop user agent in the test, or check **Issues** from a normal browser. See [troubleshooting](/sdk/javascript/troubleshooting/).

## Edge runtime

The edge SDK (`@newtalaria/nextjs/edge`) sends errors and messages, with release, user, tags, breadcrumbs and `serviceName`. It has no tracing, logs API, flags or analytics. Wrap middleware and edge route handlers so a thrown error is sent before the isolate ends:

```ts
// middleware.ts
import { withMiddleware } from '@newtalaria/nextjs/edge';

export default withMiddleware(async (request) => {
  // your middleware
});
```

```ts
// app/api/hello/route.ts (export const runtime = 'edge')
import { withRouteHandler } from '@newtalaria/nextjs/edge';

export const GET = withRouteHandler('api/hello', async () => Response.json({ ok: true }));
```

For `onRequestError` on the edge runtime, export it from `@newtalaria/nextjs/edge` instead of `/server`.

## Releases and source maps

`withTalariaConfig` does **not** upload source maps unless `TALARIA_RELEASE_KEY` is set (a secret key with `releases:write`, never a browser key). The release is `TALARIA_RELEASE`, or `<branch>@<sha7>` from well-known CI variables, inlined as `NEXT_PUBLIC_TALARIA_RELEASE` and `NEXT_PUBLIC_TALARIA_COMMIT_SHA`. Leave `release` out of `init`, or set it to the same value.

After `next build` compiles (Next 15.4+), the plugin can create the release (`POST /v1/releases`) and upload `.next/static` maps (`POST /v1/source-maps`) under `_next/static/…`, then delete the `.map` files. A failed upload never fails the build. To upload at deploy time instead, pass `{ uploadSourceMaps: false, hideSourceMaps: false }` and run `npx talaria-nextjs upload`.

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/javascript/nextjs/errors/)
- [Logs](/sdk/javascript/nextjs/logs/)
- [Tracing](/sdk/javascript/nextjs/tracing/)
- [Releases](/sdk/javascript/nextjs/releases/)
- [Configuration](/sdk/javascript/nextjs/configuration/): every init option, generated from the SDK.

Source maps upload at build time when `TALARIA_RELEASE_KEY` is set (see Releases and source maps above).

## Keys

The browser entry takes a publishable `tal_pk_…` key (`NEXT_PUBLIC_TALARIA_BROWSER_API_KEY`); the server and edge entries take a secret `tal_sk_…` key (`TALARIA_API_KEY`). Make one key pair per environment; the key decides the environment. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/javascript/nextjs/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See `examples/next/` in the [talaria-js-sdk](https://github.com/newtalaria/talaria-js-sdk) repo for `global-error.tsx`, a Server Action, and a Route Handler. More: [configuration](/sdk/javascript/nextjs/configuration/), [errors](/sdk/javascript/nextjs/errors/), [tracing](/sdk/javascript/nextjs/tracing/).
