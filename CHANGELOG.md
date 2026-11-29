# Changelog

All notable changes to `ngx-react-interop` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Documentation site moved from Storybook to ng-doc (English/Russian, live MUI demos, API reference generated from TSDoc, prerendered, deployed to GitHub Pages); TypeDoc removed. Storybook stays as the internal scenario test harness (ADR 0014).
- Docs site language: the root redirects to the English Introduction (a saved choice or the browser language may pick Russian), the sidebar and the navbar show one language and are translated with it, the language switcher is a globe menu, and the GitHub link is an icon.
- Docs site theme: the default is Auto (follows the system), the toggle cycles Auto, Light, Dark, the dark theme no longer gets MUI's dark text from `CssBaseline`, and the MUI demos follow the site theme.

## [1.1.1] - 2026-11-29

### Changed

- Release workflow publishes with npm trusted publishing (OIDC) instead of a long-lived `NPM_TOKEN`.

## [1.1.0] - 2026-11-29

### Added

- `injectReactProps(Component, options?)`: the props a bridge would pass to a React component (inputs, outputs, `model()`s, contributed props, the `props` option) as a signal, without rendering it. For children that a parent bridge renders itself: React parents that clone their children (MUI `Tabs`, `Stepper`), lists, tables and SVG composition ([#1](https://github.com/mokeev1995/ngx-react-interop/issues/1)). Story _Bridges/Collected children_, guide section _Children that a React parent clones_.

## [1.0.0] - 2026-11-28

First stable release.

### Added

- Server rendering and prerendering (ADR 0013): `ngx-react-interop/server` with `provideReactInteropServer({ timeout })` puts the markup of bridged React components into SSR and prerendered HTML (root providers, scopes, parent React context, Angular content as `children`, slots, `AngularTemplate`/`AngularComponent`, routing and forms hooks). The browser takes over without a flash of empty hosts; errors and timeouts never break the response. New optional peer dependency: `@angular/platform-server`. Guide: _Server rendering_.
- Showcase: the sidebar follows a reading order (Introduction, Getting started, Guides from Core concepts on, then the examples) instead of the alphabet; Getting started moved out of Guides.
- Showcase: `npm run test:stories` runs every story once per language (en, ru), so `play` interactions are checked in each.
- Showcase: Storybook sidebar labels (groups, components, stories, guides) follow the toolbar language.
- Documentation: Getting started, Core concepts, Recipes, Troubleshooting and Compatibility/SSR guides; TypeDoc API reference (`npm run docs:api`).
- `ngx-react-interop/testing`: `provideReactInteropTesting()` (act environment and StrictMode) and `flushReact()` for testing bridge components.
- Routing (Angular Router owns the URL, ADR 0006/0010): `ngx-react-interop/router` (`AngularLocationSource`, `useAngularLocation`, `useAngularNavigate`, `useRouteParams`, `useQueryParams`, `useRouteData`, `AngularLink`), `ngx-react-interop/react-router` (`AngularRouter`, `withReactRouter`) and `ngx-react-interop/tanstack-router` (`createAngularHistory`). Navigation from React runs Angular guards and resolvers; cancelled navigation never reaches React.
- `ngx-react-interop/forms`: `ReactValueAccessor` makes a bridged React field a `ControlValueAccessor` (`formControl`, `formControlName`, `ngModel`); `formErrorProps()` shows Signal Forms errors as `error`/`helperText`. Bridges that implement `FormValueControl` / `FormCheckboxControl` work with `[formField]`. React callbacks now flush Angular synchronously, so controlled inputs keep fast keystrokes.
- Scopes: `<react-scope [providers]>` adds React providers for the bridges inside it; `provideReactScope()` adds them for a route (or any environment injector). Scopes nest in each other and in the root providers.
- Content: `ng-content` → `children` (Angular bindings and control flow stay live), `<ng-template reactSlot>` for named slots and, with `reactSlotParams`, render props; bridges nested in content render inside the parent's React tree and see its React context; `<react-component>` accepts content.
- `ngx-react-interop/react`: `AngularTemplate` and `AngularComponent` render Angular templates and components inside React code.
- `ngx-react-interop/react` hooks for React code rendered by a bridge: `useInjector`, `useInject` (services and tokens from the bridge's element injector, `{ optional }`), `useSignal`, `useWritableSignal`, `useObservable` (`toSignal` semantics: `initialValue` / `requireSync`) and `useResource` (snapshot, `isLoading`, `reload`).
- `injectReactComponent(Component, options)`: Angular bridge components for React components. Signal inputs and `model()`s become props, outputs become `on<Output>` callbacks (renaming and argument mapping via `outputs`), `exclude` and a reactive `props` option; returns the props and the React ref as signals.
- `contributeReactProps()`: directives on a bridge host add props without changing the bridge.
- `<react-component [component] [props]>` (`ReactComponentHost`): render any React component without a bridge class.
- Storybook: MUI examples for bridges, root providers, StrictMode and error handling, with guides and a scenario matrix check.
- `provideReactInterop()` with `withReactProviders()` and `withStrictMode()`: configure the single shared React tree once, at the application level.
- `reactProvider(Component, props | () => props)`: declare React providers; factory props run in an injection context and react to signals.
- Shared React root (internal): created lazily in the browser only, isolates render errors per bridge and reports React errors to Angular `ErrorHandler`, unmounted with the injector.
- Workspace: Angular 22 library (`ngx-react-interop` with entry points `react`, `forms`, `router`, `react-router`, `tanstack-router`, `testing`) and the `showcase` app that hosts Storybook.
- Tooling: Vitest unit tests, Storybook 10 (Vite) with story tests in Chromium, ESLint, Prettier, CI.

[Unreleased]: https://github.com/mokeev1995/ngx-react-interop/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/mokeev1995/ngx-react-interop/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/mokeev1995/ngx-react-interop/releases/tag/v1.0.0
