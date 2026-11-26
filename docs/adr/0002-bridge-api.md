# 0002 — `injectReactComponent` bridge API

**Status:** Accepted

## Context

Angular must know a component's inputs and outputs at compile time (`input()` / `output()` class fields), so bridges cannot be generated at runtime. Bridges should still be tiny, typed, and free of decorator APIs and inheritance.

## Decision

- A bridge is a regular standalone component that declares signal `input()`/`model()`/`output()` fields and calls `injectReactComponent(ReactComponent, options?)` in a field initializer.
- Default mapping, via `reflectComponentType`:
  - input `foo` → prop `foo`; `undefined` is omitted so React defaults apply;
  - output `bar` → prop `onBar`.
- Overrides: `outputs` rename map, `exclude`, and `props: () => ({...})` for custom computed mapping.
- Props are a `computed` signal. The React side subscribes through the public `useSignal` hook (dogfooding).
- An ad-hoc `<react-component [component] [props]>` is built on the same function.

## Consequences

- Composition over inheritance, testable in isolation, idiomatic `inject*()` style.
- Typing input fields against `ComponentProps<typeof X>` is the author's job (a schematic may generate it later; see backlog).
