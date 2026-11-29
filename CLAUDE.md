# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository.

## Project

`ngx-react-interop` is an npm library that lets **zoneless, signal-based Angular (≥ 22)** apps use **React (≥ 19)** components, with `@mui/material` as the reference ecosystem. The roadmap and architecture are in [`docs/plan.md`](docs/plan.md). Decisions are recorded in [`docs/adr/`](docs/adr). Read the relevant ADR before changing architecture, and add a new ADR when you make an architectural decision.

## Layout

```
projects/ngx-react-interop/      library (built by @angular/build:library; entry points = package.json "exports")
  src/                           core: provideReactInterop, scopes, injectReactComponent, slots
  react/ forms/ router/          secondary entry points (each: src/public-api.ts)
  react-router/ tanstack-router/ testing/
  test/                          test setup + package-level tests
projects/ssr-app/                SSR/prerender test app (English literals, no i18n) + E2E in e2e/ (ADR 0013)
projects/showcase/               Angular app hosting Storybook; MUI example bridges + stories (internal test harness)
  .storybook/                    Storybook 10 (@storybook/angular-vite)
  src/stories/                   *.stories.ts (scenario tests)
projects/docs/                   ng-doc site: public guides, demos, API reference (ADR 0014)
  docs/{en,ru}/                  mirrored page trees (`ng-doc.page.ts` + `index.md`)
  docs/demos/<area>/             demo components over the showcase examples (`.ts` only)
  docs/api/ng-doc.api.ts         API reference from TSDoc
  e2e/ test/                     docs tests (`npm run test:docs`)
  src/testing/update-args.ts     updateArgs() for play functions
docs/                            plan.md, adr/
.claude/skills/                  project skills (tdd, create-bridge, add-react-hook, write-docs, verify, release)
```

Imports between entry points and from the showcase use the package name (`ngx-react-interop/react`). Root `tsconfig.json` `paths` map these names to the sources.

## Commands

| Task                                  | Command                                                                    |
| ------------------------------------- | -------------------------------------------------------------------------- |
| Library unit tests (Vitest, jsdom)    | `npm run test:watch` · single run: `npm test`                              |
| One test file                         | `npx ng test ngx-react-interop --watch=false --include='**/scope.spec.ts'` |
| Coverage (≥ 90% gate)                 | `npm run test:coverage`                                                    |
| Story tests (render + play, Chromium) | `npm run test:stories` (every language) · one: `-- --project storybook-ru` |
| Storybook dev (internal)              | `npm run storybook` (port 6006)                                            |
| Docs site dev (ng-doc)                | `npm run docs` (port 4300)                                                 |
| Docs site build (+ showcase)          | `npm run docs:build` · tests: `npm run test:docs`                          |
| Regenerate ng-doc sources             | `npm run docs:generate` (`typecheck` runs it first)                        |
| Showcase app                          | `npm start` (port 4200)                                                    |
| Lint / format / types                 | `npm run lint` · `npm run format` · `npm run typecheck`                    |
| Build library + package checks        | `npm run build && npm run check:package`                                   |
| SSR app build + E2E (Node, Chromium)  | `npm run test:ssr`                                                         |
| **All gates**                         | `npm run verify`                                                           |

## Non-negotiable rules

### Process

- **TDD.** Write a failing test first, make it pass with the simplest code, then refactor. No production code without a test that needed it. Use the `tdd` skill.
- **Definition of done** for a feature: tests green; TSDoc on every public symbol; a working MUI story with a `play` test and an args-reactivity check (Storybook); the scenario registered in the scenario matrix (`scenarios.ts`) and in `projects/docs/docs/scenario-pages.ts`; an ng-doc demo and a guide section **in both languages** (`docs/en` and `docs/ru`); a `CHANGELOG.md` entry under _Unreleased_.
- Run `npm run verify` before declaring work complete.

### Principles applied here

- **SRP:** portal registry, root renderer, scope, bridge and props aggregation are separate units.
- **OCP:** extend props through the props aggregator (forms, routing), never by editing a bridge.
- **DIP:** React-side code depends on small interfaces (`PortalStore`, `Injector`), not on concrete Angular services.
- **KISS / YAGNI:** small public API. No MUI wrappers inside the package. No speculative features, with one exception: the SSR-safety rules below.
- **DRY:** share primitives (`subscribeToSignal`, `useAngularView`, `composeProviders`). Story code panels come from the real source files, never copied text.

### Angular

- Signal APIs only: `input()`, `output()`, `model()`, `viewChild()`, `contentChildren()`, `inject()`, `host: {}`. ESLint bans `@Input/@Output/@ViewChild/@HostBinding/@HostListener/NgZone`.
- Zoneless: never rely on zone.js; state that drives templates must be signals.
- Standalone, `ChangeDetectionStrategy.OnPush`, `@if/@for` control flow. File names have no type suffix (`react-scope.ts` → `ReactScope`).
- Angular components and directives live in `.ts` files only, never `.tsx`: Storybook's Analog compiler drops signal input/output metadata of components in `.tsx`. Use `createElement` in bridges; keep JSX for pure React files.
- Bridges that accept content or slots use `template: '<ng-content />'` (ADR 0008).
- Selector prefixes: library `react-`/`nri-`; showcase `app-`, MUI bridges `mui-`.

### React

- Function components and hooks only. Follow the Rules of Hooks (`eslint-plugin-react-hooks`). The one exception is error boundaries (`EntryErrorBoundary`), which React only supports as class components.
- Effects must be StrictMode-safe: subscribe and clean up symmetrically; never assume a single mount.
- External state goes through `useSyncExternalStore`.

### SSR (ADR 0013)

- Server rendering lives in `ngx-react-interop/server`. Server-only code (`react-dom/static`, `@angular/platform-server`) is imported there and nowhere else.
- Bridges, scopes and slots mount only through `afterHostRender()`; ESLint bans `afterNextRender` in the library.
- Side effects during React render are allowed only in the server branch, where `use(ɵServerRenderContext) !== null`.
- No `window` or `document` access at module top level. Get the DOM through `inject(DOCUMENT)`. The server DOM (domino) has no `Element.append()`/`prepend()`/`replaceWith()`, no iterable `NodeList` and no global `Node`: use `appendChild`, `insertBefore`, `removeChild`, `Array.from` in code that runs on the server.
- Check a bridge with a new kind of content or slots on a page of `projects/ssr-app` (`npm run test:ssr`).

## Testing notes

- The library test target runs with `isolate: true` (angular.json): the server React renderer (`react-dom/static`) shares the `react` module with the client renderer and made other files flaky when they shared one context (ADR 0013).
- `IS_REACT_ACT_ENVIRONMENT` is set in `projects/ngx-react-interop/test/setup.ts`.
- To flush Angular effects/CD and React renders together, use `await flush()` from `projects/ngx-react-interop/test/act.ts` (it calls `TestBed.tick()` inside `act()`).
- Signal → React subscriptions go through `subscribeToSignal` (internal) and the public `useSignal` (`ngx-react-interop/react`, which the core imports by package name; ADR 0007). Effects are root effects on the `EnvironmentInjector`, so React keeps updating inside detached views. Subscriptions compare against the value at subscription time, because React subscribes after commit and a change can land before Angular's first effect run.
- `.spec.tsx` is supported for React-side tests (`@testing-library/react`). Wrap hooks with `withInjector()` from `projects/ngx-react-interop/test/with-injector.tsx` (StrictMode + injector context).
- Resource loaders settle over several microtasks: wait a macrotask (`setTimeout`) before `flush()`.
- Storybook (see ADR 0005):
  - Stories render through an explicit `render` template and are not driven by `component` args. With `component` set, Storybook overwrites signal `output()` fields with arg spies.
  - Change args in `play` only through `updateArgs(ctx, {...})` from `src/testing/update-args.ts`. It works both in the real preview and under `addon-vitest`. The manager keeps changed args in the URL; `preview.ts` resets them once `play` has finished (`trackStartArgs`), so a reload does not start a story with args the test changed. To check stories by hand, give the preview focus first (`userEvent` needs it).
  - `.storybook/main.ts` must keep the absolute `tsconfig` path. Otherwise signal inputs and outputs are silently not bound.
  - Every story is listed in `src/stories/scenarios.ts`; the test-only story `scenario-matrix.stories.ts` (tag `!dev`) enforces it.
- `injectReactComponent` reads the component instance from its `ChangeDetectorRef` view context (internal Angular API, ADR 0002); keep that in `injectComponentInstance()` only.

### ng-doc (ADR 0014)

- Generated sources live in `ng-doc/docs` (git-ignored); `ng build docs` runs the generator, `npm run docs:generate` does it alone. `npm run typecheck` runs it first, so a clean checkout (CI) type-checks too.
- A page is a folder with `ng-doc.page.ts` and `index.md`, mirrored in `en` and `ru`. Keywords are unique: `XPage` in `en`, `XRuPage` in `ru`. A broken `*` keyword reference breaks the build.
- Demos are `.ts` components in `docs/demos/<area>/`, registered in `demos: {...}` of both pages and shown with `{{ NgDocActions.demo("X") }}`. Never `expanded: true`. Code comes from real files (`// snippet-from-file=...`). `?raw` paths must be relative; `document.baseURI` does not exist on the server (use `import.meta.env.BASE_URL`).
- Routing demos run in the showcase app embedded as an iframe (`demo-embedded-showcase`); in `npm run docs` the iframe shows the docs site itself, use `npm run docs:build` to see it.

### Localization (ADR 0012)

- Showcase texts are English/Russian. No literal user-visible strings in `projects/showcase/src/examples`: add the key to both languages in `src/i18n/messages.ts`, use `t()` (Angular, expose it as `protected readonly t = t`) or `useT()` (React).
- Guides are ng-doc pages in two mirrored trees, `projects/docs/docs/en` and `docs/ru` (ADR 0014). `npm run test:stories` runs every story once per language (a vitest project per key of `locales`, `__STORY_LOCALE__` sets the `locale` global), so `play` functions must pass in all languages: take texts that come from `messages.ts` with `t('key')` in `play`, and keep literals only for story args and data. Russian variants are `globals: { locale: 'ru' }` stories tagged `!dev`.
- Sidebar labels are translated in the manager (`.storybook/manager.ts`) from `src/i18n/sidebar.ts`, keyed by the English name. A new story title, story name or guide needs an entry there; the scenario matrix fails on a missing story label.

## Don't

- Add `@mui/*` (or any UI kit) to the library's dependencies. MUI is a showcase devDependency only.
- Publish public API without TSDoc and a story.
- Commit, push or publish unless asked.
