# 0014. Documentation engine: ng-doc (Storybook stays as the test harness)

Status: Accepted

## Context

Storybook was both the public documentation site and the scenario test harness. MDX guides had no GFM tables, the two languages shared one page through `<En>`/`<Ru>` (ADR 0012), the API reference was a separate TypeDoc site, and none of it was prerendered. ng-doc is built for Angular documentation: markdown pages, live demos as Angular components, an API reference from TSDoc, search and prerendering.

## Decision

- **Public documentation is ng-doc** in `projects/docs` (Vite-host engine). Storybook is internal: stories, `play` tests, the scenario matrix and `npm run test:stories` (per language) stay.
- **Two mirrored page trees**, `docs/en/**` and `docs/ru/**`, served under `/en` and `/ru` from one build. Russian ng-doc texts come from `provideNgDocTexts(NG_DOC_TEXTS_RU)`; the `locale` signal follows the URL (`locale-from-url.ts`). The root and the bare `/en`, `/ru` redirect to the Introduction (static `redirectTo`, so the prerendered `index.html` is the English Introduction); in the browser a saved choice (`localStorage`), then `navigator.language`, picks the language at the root. The navbar and the sidebar render inside `LocaleScope`, which gives them an injector of the current language (`NG_DOC_CONTEXT` filtered by `localeNavigation`, `NG_DOC_TEXTS_RU` for Russian) and recreates them when the language changes, because ng-doc reads navigation and texts once, at component creation. The sidebar therefore shows one language plus the API reference. The header has a globe menu for the language and an icon link to GitHub. Known limitation: a direct load of `/api/**` is English (the language of such a path is unknown on the server); a client-side move to it keeps the language. `docs-structure.spec.ts` checks that both trees have the same files and unique keywords (`XPage`, `XRuPage`).
- **Demos are thin wrapper components** (`docs/demos/<area>/*.ts`, `.ts` only) over the showcase bridges and examples, imported through the `@showcase/*` alias. Code in the docs comes from real files (`snippet-from-file`), never copied text. MUI bridges and examples stay in `projects/showcase`; the library keeps no `@mui/*` dependency.
- **API reference** is `docs/api/ng-doc.api.ts`, generated from TSDoc under `/api`. TypeDoc and `docs:api` are removed.
- **Strict mode everywhere.** Demos run under `withStrictMode()`. Isolated demos (`isolated: true`, own root injector, URL `/demo-preview/...`) are used when a demo needs its own `ErrorHandler`. Do not set `expanded: true` on a demo: it opens the code tab and hides the preview.
- **Routing demos** (Angular Router, React Router, TanStack Router, route scopes) own the URL, so they run in the showcase app (`/?demo=<id>&lang=<language>`, `src/app/embedded-demo.ts`) embedded as an iframe from `<base>/showcase/`.
- **Prerendering and deploy.** The site is prerendered (domino: use `import.meta.env.BASE_URL`, not `document.baseURI`). `npm run docs:build` builds ng-doc, then the showcase into `dist/docs/browser/showcase`, adds `404.html` (the client-rendered shell) and `.nojekyll`. The `docs` job of `release.yml` publishes it with `DOCS_BASE_HREF=/ngx-react-interop/`.
- **Gates.** `npm run verify` ends with `test:docs`: structure tests plus prerender and Playwright checks against the built site.

## Consequences

- A feature needs a Storybook story (tests) **and** a demo with a guide section in both languages (docs). `scenarios.ts` and `docs/scenario-pages.ts` list the same scenarios; a test compares them.
- `verify` is longer (the docs build plus the showcase build).
- Playgrounds derive controls from signal `input()`/`model()`; union-typed inputs get no select control.
