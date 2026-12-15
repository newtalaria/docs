# Talaria docs

Source for [docs.newtalaria.com](https://docs.newtalaria.com).

- `site/content/` is the only authored tree. Every page there is served, and the build writes a Markdown twin of each page for agents (`.md` URLs and `llms.txt`).
- `_data/reference/` holds snapshots the reference pages are generated from (MCP tools, OpenAPI, problem codes, CLI commands, SDK options). `docs.lock.yaml` pins each snapshot to its source commit.
- SDK option tables come from the `sdk-options.json` each SDK repo exports (`npm run sync:sdk`), so option names, defaults and environment variables are written once, in the SDK.

```bash
cd site
npm ci
npm run sync:sdk        # pull sdk-options.json from the SDK repos at the pinned SHAs
npm run generate        # rebuild generated pages and option tables
npm run lint:terms      # stale-term and setup-template validator
npm run build           # generate, next build, Pagefind, .md twins, secret-lint
npm run linkcheck
npm run mcp:bundle      # manifest.yaml + Markdown pages for the MCP docs tools (TALARIA_DOCS_ROOT)
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the page template and the rules the validator enforces. Nothing here deploys; publishing is an Infra step.
