---
title: GitHub Actions
description: Create a release, upload source maps and Flutter symbols, and mark a deploy from GitHub Actions.
section: guides
order: 145
---

A release workflow does four things: create the [release](/guides/releases/), build, upload [source maps or debug symbols](/guides/source-maps/), then finalize the release and mark the deploy. Every step runs the `talaria` CLI with a secret key in `TALARIA_RELEASE_KEY`.

## Prerequisites and versions

- A secret `tal_sk_…` key with **Allow creating releases (`releases:write`)** and nothing else, saved as the repository secret `TALARIA_RELEASE_KEY`. No user token belongs in CI.
- The `talaria` CLI on the runner. The generated workflow installs it from `https://get.newtalaria.com/cli` at a pinned `TALARIA_VERSION`.
- `actions/checkout` with `fetch-depth: 0`, so the release gets its commit list.

## Generate the workflow

```bash
talaria init --ci github
```

This writes `.github/workflows/talaria-release.yml` when the file does not exist. A second run leaves it alone and prints the snippet instead. For a Next.js app it looks like this:

```yaml
name: talaria-release
"on":
  push:
    branches:
      - "main"
    tags:
      - "*"
jobs:
  release:
    runs-on: ubuntu-latest
    env:
      TALARIA_RELEASE_KEY: "${{ secrets.TALARIA_RELEASE_KEY }}"
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Install the Talaria CLI
        env:
          TALARIA_VERSION: v1.2.3
        run: |
          curl -fsSL https://get.newtalaria.com/cli | sh || true
          echo "$HOME/.local/bin" >> "$GITHUB_PATH"
      - name: Create the release
        run: talaria releases new
      - name: Build
        run: |
          # build step here
      - name: Upload source maps
        run: talaria sourcemaps upload dist
      - name: Finalize the release
        run: talaria releases finalize
      - name: Mark the deploy
        run: talaria releases deploy --env production
```

Replace `# build step here` with your build, and the upload directory with the one your build writes (Flutter web: `build/web`; Flutter symbols: the `--split-debug-info` directory). `TALARIA_VERSION` is the CLI version that wrote the file.

## What each step does

1. `talaria releases new` records the release. With no `TALARIA_RELEASE`, the name is `<ref with / written as ->@<first 7 of the commit>` from `GITHUB_REF_NAME` and `GITHUB_SHA`. Set `TALARIA_RELEASE` yourself if the app build stamps a different name; it must not contain `/`.
2. `talaria sourcemaps upload` uploads maps or symbols for that release. `--repo-root` and `--strip-prefix` control the paths. See [source maps](/guides/source-maps/).
3. `talaria releases finalize` records the release again with its commit list.
4. `talaria releases deploy --env production` marks the deploy. Drop the step if you do not want a deploy marker.

## Fail-safe and strict

By default nothing here fails the job. A missing key, a key that is not `tal_sk_`, a missing CLI or a rejected upload prints one `::warning::` and the step exits 0. Run `talaria init --ci github --strict` (or add `--strict` to each command) to fail the job instead; strict also lets a failed CLI install fail the job.

## Check it worked

Push to the branch. Open **Releases** in the [dashboard](https://one.newtalaria.com): the release shows with its commits and deploy, and new issues from that build show original frames.

## Other CI

`talaria init --ci gitlab` writes `.talaria/ci-gitlab.yml` and `talaria init --ci circleci` writes `.talaria/ci-circleci.yml`: copy the job into your CI config. Both read `TALARIA_RELEASE_KEY` from a CI variable. `--ci none` writes no file and prints the commands. See [CI](/deploy/ci/).
