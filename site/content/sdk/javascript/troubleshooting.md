---
title: JavaScript troubleshooting
description: What to check when browser events do not appear.
section: sdk
order: 24
---

- Confirm a **publishable** `tal_pk_…` key in the browser. A secret key must not be in client code.
- Look for a single disable warning (at most the first eight characters of the key).
- Leave `url` unset on Talaria Cloud unless the cell is `self`. On a local stack, set it to the local ingest origin (for example `http://127.0.0.1:8082`).
- Check the environment implied by the key (a `dev` key will not show under production filters).
- Ad blockers can stop ingest; try a clean profile.
- Headless browsers (Puppeteer, Playwright, CI smoke tests) send a `HeadlessChrome` user agent. The project's crawler-bot inbound filter drops their errors after ingest has accepted them, so nothing shows in Issues. Set a normal user agent in the test, or turn the filter off in project settings.
- Next.js: use disjoint client and server entrypoints so Node `http` is not bundled into the client. See [Next.js](/sdk/javascript/nextjs/).