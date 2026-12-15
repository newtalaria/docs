---
title: Next.js tracing
description: Server and client tracing follow project settings.
section: sdk
order: 43
---

Server spans come from the Node entrypoint; client traces come from the browser entrypoint. Both follow [project settings](/get-started/project-settings/). Keep the two bundles disjoint so Node `http` never lands in the client. See the [Next.js hub](/sdk/javascript/nextjs/) and [Node tracing](/sdk/javascript/node/tracing/).

Next.js runs its own server, so a Route Handler or Server Action makes a server span only when you wrap it. Unwrapped handlers still report errors through `onRequestError`.

```ts
// app/api/orders/route.ts
import { withRouteHandler } from '@newtalaria/nextjs/server';

export const GET = withRouteHandler('api/orders', async () => Response.json({ ok: true }));
```

```ts
// app/actions.ts
'use server';
import { withServerAction } from '@newtalaria/nextjs/server';

export const saveOrder = withServerAction('saveOrder', async (id: string) => {
  // ...
});
```

Edge route handlers use `withRouteHandler` from `@newtalaria/nextjs/edge` (errors only, no spans).
