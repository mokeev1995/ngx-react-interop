---
keyword: RoutingPage
---

**Angular Router owns the URL.** It is the only code that listens to browser history. React routers run on top of it: they read the location from Angular and every navigation goes through `Router.navigateByUrl`. So Angular guards and resolvers run for navigation started in React, a cancelled navigation never reaches React, and back/forward stay consistent.

Angular owns the top segments; a React sub-app mounts on a wildcard route (`{ path: 'catalog', children: [{ path: '**', component: CatalogPage }] }`) and uses that URL as its `basename`.

## Angular Router in React (`ngx-react-interop/router`)

- `useAngularLocation()` returns the current location and re-renders after each finished navigation.
- `useAngularNavigate()` returns a stable `navigate(url, { replace, state })`.
- `useRouteParams()`, `useQueryParams()`, `useRouteData()` read the closest `ActivatedRoute` of the bridge's element.
- `<AngularLink to>` is an `<a href>` that navigates through Angular. Ctrl/Cmd/Shift/Alt clicks, middle clicks and `target="_blank"` keep the browser's behavior. Use it as MUI's `component`.

{{ NgDocActions.demo("AngularRouterDemo", { expanded: true }) }}

## React Router (`ngx-react-interop/react-router`)

Install `react-router` (v7 or newer). `<AngularRouter basename>` replaces `BrowserRouter`; inside it `<Routes>`, `<Link>`, `useNavigate` and `useLocation` work. `withReactRouter()` gives the same as a root provider. Only declarative mode is supported.

{{ NgDocActions.demo("ReactRouterDemo", { expanded: true }) }}

## TanStack Router (`ngx-react-interop/tanstack-router`)

Install `@tanstack/react-router`. Create the router with `history: createAngularHistory()` (in an injection context) and a `basepath`; type-safe `Link` and search params keep working. TanStack `blocker`s only block navigation started from TanStack: use Angular `canDeactivate` guards for the rest.

{{ NgDocActions.demo("TanStackRouterDemo", { expanded: true }) }}

## Limits

- React Router data mode (loaders, actions) and TanStack loaders need to own history and are not supported.
- On this site the router examples run in the showcase app inside an iframe with hash location, so the address bar of the page does not change. In your own app you use the normal `provideRouter()` setup.
