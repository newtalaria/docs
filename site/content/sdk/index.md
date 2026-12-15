---
title: SDKs
description: Official Talaria SDKs for JavaScript, Dart, and PHP families.
section: sdk
order: 10
---

Official SDKs send errors, traces, and related signals to `https://ingest-<cell>.newtalaria.com` (derived from the key). Leave `url` / `TALARIA_URL` unset on Talaria Cloud. The key decides the environment. A missing or invalid key disables Talaria; it does not take the app down. See [fail-safe](/get-started/fail-safe/). On a local stack or a self-hosted cell, set `url` (or `TALARIA_URL`) to its ingest origin: the key alone points at Talaria Cloud.

## JavaScript

Current release **0.7.0-dev.0** on the npm `dev` channel until GA (`latest` stays on 0.6.1).

- [JavaScript (browser)](/sdk/javascript/) — `@newtalaria/browser`
- [React](/sdk/javascript/react/) — `@newtalaria/react` (guide under JavaScript)
- [Next.js](/sdk/javascript/nextjs/) — `@newtalaria/nextjs`
- [Node.js](/sdk/javascript/node/) — `@newtalaria/node`

## Dart and Flutter

- [Dart](/sdk/dart/) — `talaria` **0.4.2**
- [Flutter](/sdk/flutter/) — `talaria_flutter` **0.3.2** (publishable key only)
- [Serverpod](/sdk/serverpod/) — `talaria_serverpod` **0.3.4** (with `talaria` **0.4.2**, Serverpod **^4.1.0**)

## PHP

Current release **dev-main** until GA (latest stable tag 3.1.1). PHP **8.1+**.

- [PHP](/sdk/php/) — `talaria/talaria`
- [Laravel](/sdk/laravel/) — `talaria/laravel` (Laravel 10, 11, 12, or 13)
- [Silverstripe](/sdk/silverstripe/) — `talaria/silverstripe` (4.13+, 5, or 6)

For stacks without an official SDK, use the [OpenTelemetry quickstarts](/guides/).
