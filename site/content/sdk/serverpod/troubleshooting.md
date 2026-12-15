---
title: Serverpod troubleshooting
description: What to check when Serverpod events do not appear.
section: sdk
order: 88
---

- Confirm the key kind matches the surface (publishable on Flutter; secret on a Dart VM server when you need releases or monitors).
- Look for a single disable warning (at most the first eight characters of the key).
- Leave `url` unset on Talaria Cloud unless the cell is `self`. On a local stack, set it to the local ingest origin (for example `http://127.0.0.1:8082`).
- Check the environment implied by the key.
- Run `talaria verify`, then see [Fail-safe](/get-started/fail-safe/).