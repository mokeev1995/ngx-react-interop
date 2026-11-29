# 0005 — Toolchain (Phase 0 spike results)

**Status:** Accepted · 2026-11-26

## Versions at bootstrap

Angular 22.3, React 19.3, TypeScript 6.0, Vitest 5.1, Storybook 10.6 (`@storybook/angular-vite`), MUI 9.6, Node 24, npm.

## Findings

1. **Library build.** Angular 22 uses `@angular/build:library` (esbuild/rolldown, no `ng-package.json`).
   - Entry points come from the library `package.json` `exports` map and must point at `.ts` files.
   - Internal `.tsx` files compile fine and emit `react/jsx-runtime` imports. **Decision:** JSX is allowed in library internals.
2. **Unit tests.** `@angular/build:unit-test` (Vitest, jsdom) runs Angular `TestBed` specs and React `@testing-library/react` specs side by side, including `.spec.tsx`.
   - `IS_REACT_ACT_ENVIRONMENT` is set in a `setupFiles` entry.
   - An Angular signal input → React re-render works in zoneless mode under `act()`.
3. **Storybook.** Storybook 10.6 has a Vite-based Angular framework (`@storybook/angular-vite`, Analog plugin) with the official `@storybook/addon-vitest`. Zoneless works. Three pitfalls:
   - **tsconfig path.** The framework resolves its default `./.storybook/tsconfig.json` from the CWD (the repo root), and then signal inputs and outputs are silently not bound. **Fix:** an absolute `tsconfig` in `.storybook/main.ts`.
   - **Outputs as args.** With `component` set, Storybook overwrites signal `output()` fields with arg spies. **Fix:** stories render through an explicit `render` template and bind outputs with `(output)="onX($event)"`. This also gives readers a real usage snippet.
   - **Args updates in `addon-vitest`.** There is no preview there (the channel is mocked), so `UPDATE_STORY_ARGS` from `play` does nothing, and `context.renderToCanvas` force-remounts. **Fix:** `updateArgs()` (`projects/showcase/src/testing/update-args.ts`):
     - in a real preview it emits `UPDATE_STORY_ARGS`;
     - otherwise it re-renders via `globalThis.globalProjectAnnotations.renderToCanvas` with `forceRemount: false`. A direct import of the renderer gives a second module instance and causes a remount.

     Verified: the same DOM node is kept in both modes.
4. **Phase 2 additions.**
   - **Dependency pre-bundling.** Vite does not discover MUI deep imports (`@mui/material/Button`) ahead of time; finding them on first use reloads the page or the test run, and `play` functions run twice (the second time with args the first run put in the URL). **Fix:** `optimizeDepsInclude` in `.storybook/main.ts`, collected from the `@mui/*` imports in `src`, used by both Storybook and Vitest.
   - **Waiting for args updates.** In the real preview `UPDATE_STORY_ARGS` round-trips through the manager. `updateArgs()` resolves on `STORY_ARGS_UPDATED`, which the preview emits after the re-render.
   - **Controls.** Without `component` in meta, Storybook shows no control for an arg without `argTypes`. Every arg declares a control; the scenario matrix story checks it.
   - **Scenario matrix check** is a test-only story (tag `!dev`): the Storybook Vitest plugin overrides `test.include`, so a plain test file could not compile story modules.
   - **MDX** has no GFM tables.
5. `@storybook/test-runner` was rejected: its support has officially ended.
6. **Release tooling.** Changesets was not adopted: it expects workspace packages and has an interactive init, while we publish a single package (YAGNI). Releases use a hand-kept `CHANGELOG.md` plus `npm version` (see the `release` skill).

## Consequences

The Storybook findings are encoded in `CLAUDE.md` and the `write-docs` skill. Revisit when Storybook changes output handling or the addon-vitest arg-update behaviour.

## Update (ADR 0014)

Storybook stays the scenario test harness (stories, `play` tests, `test:stories`, the scenario matrix). The public documentation (guides, examples, API reference) moved to ng-doc in `projects/docs`; see [ADR 0014](0014-docs-engine-ng-doc.md).
