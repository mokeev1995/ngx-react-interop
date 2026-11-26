# 0001 — One React root, bridges as portals

**Status:** Accepted

## Context

React context only flows inside one React tree. If every bridged component calls `createRoot` itself, each island needs its own copies of `ThemeProvider`, `QueryClientProvider` and so on. Context that a React parent exposes (MUI `List` → `ListItem`, `RadioGroup` → `Radio`) then never reaches children bridged separately.

## Decision

- The library keeps **one** lazily created React root per Angular environment. Every bridge registers a `createPortal(node, hostElement)` with the nearest **scope**.
- A scope is a portal registry plus a list of React providers:
  - the root scope comes from `provideReactInterop(withReactProviders(...))`;
  - nested scopes come from `<react-scope>` or route-level `provideReactScope()`.
- **Every bridge host is a scope for its own content.** A bridge projected into another bridge (`ng-content` or `reactSlot` template) finds the parent through Angular DI. It renders inside the parent's React subtree, so context the React parent provides reaches it.
- React 19 root error callbacks forward to Angular `ErrorHandler`.

## Consequences

- Contexts are declared once (DRY). Events and context behave like in a plain React app.
- One root means one reconciliation queue: a heavy component can delay others (acceptable, same as React apps).
- Portals do not server-render, which affects SSR (see 0004).
