---
keyword: ReactContextsPage
---

In a React app, providers (`ThemeProvider`, `QueryClientProvider`, …) wrap the app once. `ngx-react-interop` keeps it that way: all bridges render into **one shared React tree**, so you declare providers once, in the application config.

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideReactInterop(
      withReactProviders(
        reactProvider(QueryClientProvider, { client: queryClient }),
        reactProvider(ThemeProvider, () => ({ theme: inject(AppTheme).muiTheme() })),
        reactProvider(CssBaseline),
      ),
    ),
  ],
};
```

- Providers nest in declaration order: the first one wraps the others.
- Props are static, or a factory. The factory runs in an injection context (it may call `inject()`) and re-runs when the signals it reads change. Bridges keep their state.
- `provideReactInterop()` is optional: without it bridges work with no providers.

{{ NgDocActions.demo("RootProvidersDemo", { expanded: true }) }}

## Nested scopes

Wrap part of a template in `<react-scope [providers]>` to add React providers for the bridges inside it, like nesting providers around part of a React tree. Scopes nest: inner providers wrap the content under outer ones and under the root providers. Factory props run in the element's injection context and react to signals; a new `providers` array re-renders the subtree.

{{ NgDocActions.demo("NestedScopeDemo", { expanded: true }) }}

## Route scopes

`provideReactScope(...providers)` in a route's `providers` (lazy or not) adds React providers for everything that route renders. A child route's scope nests in its parent's.

```ts
export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('./admin-page'),
    providers: [provideReactScope(reactProvider(ThemeProvider, { theme: adminTheme }))],
  },
];
```

{{ NgDocActions.demo("RouteScopeDemo", { expanded: true }) }}

A bridge renders into the closest `<react-scope>` (or bridge) around it in the DOM; without one, into its route scope; without one, into the root. Use context-only providers in scopes (themes, clients, i18n). A provider that wraps its children in a styling element (`ScopedCssBaseline`) does not wrap the Angular content.

## StrictMode

`withStrictMode()` wraps the shared tree in React's `<StrictMode>`. Bridges are StrictMode-safe.

{{ NgDocActions.demo("StrictModeDemo", { expanded: true }) }}

## Errors

React errors (render errors, and errors React reports as uncaught or recoverable) go to Angular's `ErrorHandler`. Each bridge has its own error boundary, so one failing component does not take down the others.

{{ NgDocActions.demo("ErrorHandlingDemo", { expanded: true, isolated: true }) }}

The shared React root is created lazily, in the browser only, in a `display: contents` container appended to `<body>`. It is unmounted when the application is destroyed.
