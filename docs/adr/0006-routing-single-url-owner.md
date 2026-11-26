# 0006 — Angular Router as the single URL owner

**Status:** Accepted

## Context

Apps may want React Router or TanStack Router inside React sub-apps while Angular Router drives the shell. Two routers listening to `popstate` and writing `history` race each other, which breaks back/forward and bypasses Angular guards.

## Decision

- Angular Router is the only owner of browser history.
- `ngx-react-interop/router` exposes the Angular location as a signal and offers navigation (`navigateByUrl`, with `state`/`replaceUrl`). It updates on `NavigationEnd`.
- Adapters, each in its own entry point with optional peer deps:
  - `/react-router`: `<Router location navigator>` (declarative mode);
  - `/tanstack-router`: `createAngularHistory(): RouterHistory`.
- React sub-apps mount on Angular wildcard routes. `basename`/`basepath` can be derived from `ActivatedRoute` (`'auto'`).

## Consequences

- Guards and resolvers run for navigation from React too. Back/forward stay consistent.
- React Router data mode (loaders/actions) and TanStack loaders are not supported in 1.0 (backlog).
