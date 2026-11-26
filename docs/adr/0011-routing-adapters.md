# 0011. Routing adapters

Status: Accepted (implements ADR 0006)

## Decision

- `/router`: `AngularLocationSource` exposes the location as a signal (updated on `NavigationEnd`) and navigates with `Router.navigateByUrl`. React hooks and `AngularLink` build on it. `useRouteParams`, `useQueryParams` and `useRouteData` read the closest `ActivatedRoute` of the bridge's element injector.
- `/react-router`: `AngularRouter` renders React Router's `<Router>` with Angular's location and a navigator that calls the location source. `withReactRouter()` is the root provider form. `basename` is explicit; deriving it from `ActivatedRoute` (`'auto'`) is not implemented (YAGNI: the route URL is known where the sub-app is mounted).
- `/tanstack-router`: `createAngularHistory()` wraps TanStack's `createHistory` (re-exported by `@tanstack/react-router`, so no extra dependency). `push`/`replace`/`go` only start an Angular navigation; subscribers are notified from an effect when Angular finishes one, so cancelled navigations are invisible. TanStack's history index is kept in the history state; navigation started in Angular continues the index.

## Consequences

- TanStack `blocker`s only block navigation started from TanStack. Use Angular `canDeactivate` guards to block all navigation.
- React Router data mode and TanStack loaders are not supported (they need to own history).
- `AngularRouter` and `createAngularHistory` must be created inside Angular's injection context (the bridge's injector, or `inject()` in a component field).
