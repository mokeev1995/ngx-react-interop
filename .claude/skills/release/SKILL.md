---
name: release
description: Prepare a release of the ngx-react-interop npm package (version bump, changelog, package smoke test). Use only when the user asks to release or publish.
---

# Release

Publishing is outward-facing: confirm with the user before `npm publish` or pushing tags.

1. `npm run verify` must be green.
2. Choose the version (SemVer; pre-1.0: breaking → minor). Bump it in `projects/ngx-react-interop`:
   ```bash
   npm version <x.y.z> --no-git-tag-version --prefix projects/ngx-react-interop
   ```
3. `CHANGELOG.md`: move _Unreleased_ entries under `## [x.y.z] - YYYY-MM-DD`; leave an empty _Unreleased_.
4. Build and smoke-test the tarball:
   ```bash
   npm run build && npm run check:package
   cd dist/ngx-react-interop && npm pack
   ```
   Install the `.tgz` into a fresh Angular 22 zoneless app with `@mui/material`. Create it outside this workspace with a standalone CLI (the local `ng` refuses `new` inside a workspace):
   ```bash
   npx -y @angular/cli@22 new smoke --zoneless --defaults --skip-git --ssr=false --routing=false --skip-tests
   cd smoke && npm i <path>/ngx-react-interop-x.y.z.tgz react react-dom @mui/material @emotion/react @emotion/styled && npm i -D @types/react @types/react-dom
   ```
   Run the README quick start verbatim, `ng build`, serve `dist/smoke/browser` and click the button (the Angular counter must update and the MUI theme must apply).
   Also smoke-test SSR: create a second app with `--ssr`, add `provideReactInteropServer()` to `app.config.server.ts`, `ng build`, start `node dist/smoke/server/server.mjs` and check with `curl` that the HTML contains the React markup (for example `MuiButton-root`).
5. Commit `chore(release): x.y.z`, tag `vx.y.z` (after user confirmation).
6. Let the `release` GitHub workflow publish on the tag. It uses npm trusted publishing (OIDC, no token): the trusted publisher on npmjs.com must match repo `mokeev1995/ngx-react-interop`, workflow `release.yml` and environment `github-pages`, and the job needs `id-token: write` and npm ≥ 11.5.1. Do not publish from a laptop. The same workflow deploys the documentation site (job `docs`: ng-doc + showcase, `DOCS_BASE_HREF=/ngx-react-interop/`) to GitHub Pages; Storybook is not deployed. A docs-only change needs no release: `docs.yml` deploys the site on a push to `main` (or by hand, `gh workflow run docs.yml`); the `github-pages` environment must allow the `main` branch as well as `v*` tags.
