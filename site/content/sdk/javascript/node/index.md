---
title: Node.js
description: Install @newtalaria/node for process errors and HTTP spans.
section: sdk
order: 50
---

`@newtalaria/node` captures process errors, incoming HTTP SERVER spans, outgoing `http`/`https` CLIENT spans with W3C `traceparent`, and optional `pg` / `mysql2` / `ioredis` wrappers. Prisma, Drizzle, and Kysely record SQL when you wrap the pool they use.

## Prerequisites and versions

- Node.js 18 or newer.
- Package: `@newtalaria/node`, installed from the `dev` channel until GA. Building Next.js? Use [`@newtalaria/nextjs`](/sdk/javascript/nextjs/) instead.

## Install

```bash
npm install @newtalaria/node@dev
```

Until GA the JavaScript SDKs ship on the `dev` channel. `@dev` installs the newest dev build (`0.7.0-dev.N`), and `latest` stays on the 0.6 line. To pin a build, use the exact version, for example `@newtalaria/node@0.7.0-dev.3`.

## Initialise

```ts
import http from 'node:http';
import { Talaria, handleHttpRequest } from '@newtalaria/node';

Talaria.init({
  apiKey: process.env.TALARIA_API_KEY!, // tal_sk_…
  remoteConfig: true,
});

http.createServer((req, res) => {
  handleHttpRequest(req, res);
  res.end('ok');
}).listen(3000);
```

The API key decides the environment. Long-lived workers should call `Talaria.resetRequestState()` between jobs.

### Express

`@newtalaria/node` has no Express plugin. Call `Talaria.init` before you create the app, add `handleHttpRequest` as the first middleware for SERVER spans, and capture errors in an Express error handler, because Express catches route errors before they reach the process-level handlers:

```ts
import express from 'express';
import { Talaria, handleHttpRequest } from '@newtalaria/node';

Talaria.init({ apiKey: process.env.TALARIA_API_KEY! }); // tal_sk_…

const app = express();
app.use((req, res, next) => {
  handleHttpRequest(req, res);
  next();
});

app.get('/boom', () => {
  throw new Error('boom');
});

// Error handler: register it after your routes.
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  void Talaria.captureException(err);
  res.status(500).send('error');
});

app.listen(3000);
```

## Check it worked

```ts
Talaria.captureException(new Error('Talaria test error'));
```

Run this once, then open **Issues** in the [dashboard](https://one.newtalaria.com). The test error shows as a new issue in the key's environment. Nothing there? See [troubleshooting](/sdk/javascript/troubleshooting/).

## What you can turn on

Errors are on from init. Tracing, analytics and sampling follow [project settings](/get-started/project-settings/), so you switch them on in the dashboard, not in code.

- [Errors](/sdk/javascript/node/errors/)
- [Logs](/sdk/javascript/node/logs/)
- [Tracing](/sdk/javascript/node/tracing/)
- [Metrics](/sdk/javascript/node/metrics/)
- [Releases](/sdk/javascript/node/releases/)
- [Configuration](/sdk/javascript/node/configuration/): every init option, generated from the SDK.

`Talaria.logger()` sends severity-named logs; `Talaria.checkIn` and `Talaria.withMonitor` report cron and job check-ins.

## Keys

Use a secret `tal_sk_…` key from `TALARIA_API_KEY` and never ship it to a browser or app. Make one key per environment (for example `dev` and `prod`); the key decides the environment, so there is no `environment` option. On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud. See [environments and API keys](/get-started/environments-and-api-keys/).

## Troubleshooting

- **Nothing in Issues:** check the key's environment matches the one you are viewing, and that the key is not revoked. Init never throws: a missing or invalid key disables the SDK and logs one warning.
- **Local stack:** a key with no `url` sends to Talaria Cloud. Set `url` or `TALARIA_URL`.
- More: [troubleshooting](/sdk/javascript/node/troubleshooting/) and [fail-safe](/get-started/fail-safe/).

## Next steps

See [configuration](/sdk/javascript/node/configuration/), [errors](/sdk/javascript/node/errors/), and [tracing](/sdk/javascript/node/tracing/).
