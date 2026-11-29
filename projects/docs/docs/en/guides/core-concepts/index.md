---
keyword: CoreConceptsPage
---

## One React root, many portals

The library creates **one** React root (lazily, in the browser). Each bridge adds a portal to it, rendered into the bridge's host element. So:

- root providers are declared once and apply to all bridges;
- React events and context work like in a normal React app;
- a bridge nested in another bridge's content renders inside the parent's React subtree and sees its context (MUI `List` → `ListItem`).

## Scopes

A _scope_ is a place in the React tree that bridges attach to, with its own providers. The root is the default scope. `<react-scope [providers]>` adds a scope for the elements inside it, and `provideReactScope()` adds one for a route. A bridge picks the closest scope by DOM position, then the route scope, then the root.

## Props

A bridge's props are one signal: mapped inputs and outputs, then props contributed by directives on the same element (forms, `contributeReactProps`), then the bridge's own `props` option. React reads it with the same `useSignal` that is public API.

## Change detection

The app is zoneless. React callbacks that write to an `output()` or `model()` flush Angular synchronously (so controlled inputs keep fast typing); everything else is signals: state that drives templates must be a signal.

## Host elements

Bridge hosts use `display: contents`, so they do not affect layout. Shadow DOM encapsulation is not supported (Emotion injects styles into `document.head`).

Decisions behind this are recorded in the ADRs (`docs/adr`).
