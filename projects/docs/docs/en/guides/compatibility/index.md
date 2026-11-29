---
keyword: CompatibilityPage
---

## Versions

- Angular: 22 or newer, zoneless. The library never uses zone.js or `NgZone`.
- React and React DOM: 19 or newer.
- TypeScript: strict mode. Browsers: evergreen (the same as Angular).

## Optional peer dependencies

Install only what the entry points you use need:

- `ngx-react-interop/forms`: `@angular/forms`
- `ngx-react-interop/router`: `@angular/router`
- `ngx-react-interop/react-router`: `@angular/router`, `react-router` (7+)
- `ngx-react-interop/tanstack-router`: `@angular/router`, `@tanstack/react-router` (1+)
- `ngx-react-interop/server`: `@angular/platform-server`

UI kits such as MUI are never dependencies of the library.

## Known limits

- React Router data mode and TanStack loaders are not supported (they need to own history).
- Shadow DOM encapsulation is not supported.
- `injectReactComponent` reads the component instance through an internal Angular API (ADR 0002); the test suite guards it against Angular upgrades.

## SSR

Server-side rendering and prerendering are supported through `ngx-react-interop/server`; see the `*ServerRenderingPage` guide. Without `provideReactInteropServer()` the code stays SSR-safe: no `window` or `document` at module level, the React root is created only in the browser, and on the server a bridge renders an empty host without throwing.
