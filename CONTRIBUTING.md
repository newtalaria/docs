# Contributing to Talaria docs

Author pages in `site/content/`. There is no other source tree.

## Frontmatter

```yaml
---
title: Node.js
description: Install @newtalaria/node and send your first error.
section: sdk
order: 50
---
```

## SDK quickstart template

Every SDK quickstart (`site/content/sdk/**/index.md`) uses these headings, in this order, so people and agents find the same thing in the same place:

1. Prerequisites and versions
2. Install
3. Initialise
4. Check it worked
5. What you can turn on
6. Keys
7. Troubleshooting
8. Next steps

## Generated facts

Don't type facts that have a source:

- **Option tables** live between `<!-- generated:sdk-options <source> <package> -->` markers and come from each SDK repo's `sdk-options.json`. Change the SDK, bump the SHA in `docs.lock.yaml`, run `npm run sync:sdk && npm run generate`.
- **Reference pages** (MCP tools, errors, OpenAPI, CLI, SDK options) are generated from `_data/reference/`.

## The validator

`npm run lint:versions` fails on Talaria SDK versions that are not the current published dev builds (the list is at the top of `site/scripts/check-sdk-versions.mjs`).

`npm run lint:terms` fails on:

- removed MCP tool names and v1 terms (`search_events`, `search_traces`, `search_logs`, `search_metrics`, `get_project_stats`, `list_docs`) and the `mcp:write` scope;
- an MCP protocol version that the server's tool export doesn't advertise;
- the stale "gRPC not supported" claim;
- "leave `url` unset" guidance with no note for the local stack;
- an SDK quickstart missing a template heading;
- an install command that pins a typed version for a package that has a dev channel. Install lines use `@dev` (npm) and `dev-main` (Composer) until GA.
