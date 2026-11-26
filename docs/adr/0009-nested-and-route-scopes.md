# 0009 — Nested scopes: `<react-scope>` and `provideReactScope()`

**Status:** Accepted · 2026-11-26

## Context

Root providers (`withReactProviders`) apply to every bridge. Parts of an app need extra or different React context: a dark section, a feature area with its own `QueryClient`, a lazy route with a date-library `LocalizationProvider`. In React you would nest providers around that part of the tree.

## Decision

A bridge (or scope) renders into its **parent scope**, found in this order:

1. the closest scope element by DOM position (bridge hosts, `<react-scope>`, React-mounted Angular views; ADR 0008);
2. else the closest **environment scope** in DI (`provideReactScope()` in route or environment providers);
3. else the shared root.

- **`<react-scope [providers]>`** is a scope element. It registers its registry on creation, mounts into its parent scope in `afterNextRender`, and renders its providers around its outlet. Provider DOM, if any, goes into the `<react-scope>` element through a portal. Providers come from the `providers` input; factory props run in the element's injection context and react to signals. A new providers array re-renders the scope's subtree.
- **`provideReactScope(...providers)`** returns `EnvironmentProviders` for route `providers` (or `createEnvironmentInjector`). Each environment injector gets a `ReactEnvironmentScope`. It mounts lazily, on the first bridge that uses it, into its parent environment scope (`skipSelf`) or the root, and unmounts when the injector is destroyed. Bridges reach it through their element injector, which inherits the route's environment injector.
- Root providers, `<react-scope>` and route scopes share one implementation of reactive provider rendering.

## Consequences

- Nesting composes as in React: inner providers wrap the content under outer ones.
- Environment scopes follow the injector tree, not the DOM: a route's scope applies to its routed components wherever the router renders them.
- Providers that wrap their children in DOM for styling (e.g. `ScopedCssBaseline`) do not wrap the Angular content: their element is placed in the `<react-scope>` element, and content stays where Angular put it. Context-only providers (themes, clients, i18n) are the intended use.
