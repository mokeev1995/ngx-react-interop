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
  An `outputs` entry may be `{ prop, map }`: `map` gets the React callback arguments (typed from the prop) and returns the emitted value, e.g. MUI `onChange(event, value)`.
- Emitting to a `model()` calls `set()`, so the bridge's own value updates even without two-way binding.
- Props are a `computed` signal; the React side subscribes through `useSignalValue` (`useSyncExternalStore`), the primitive the public `useSignal` hook will share.
- An ad-hoc `<react-component [component] [props]>` is built on the same internal function.
- `injectReactComponent` returns `{ props, ref }`; `ref` is a signal of the React ref (React 19 passes `ref` as a prop).

## Implementation notes (Phase 2)

- **Finding the component instance.** `inject*()` functions cannot see `this`, and passing `this` does not help typing (in a field initializer `this` is the polymorphic `this` type, so `outputs` keys cannot be checked against it). The instance is read lazily from the component's `ChangeDetectorRef`: for a component it is the component's own view, whose `context` is the instance. `context` is not on the public `ChangeDetectorRef` type, so this relies on Angular internals; it is isolated in one function and covered by tests running on every Angular version in the CI matrix. A self-lookup (`injector.get(type, null, { self: true }) === instance`) rejects calls from directives, whose `ChangeDetectorRef` is a parent component's view.
- **Mount timing.** The portal is added in `afterNextRender`, so inputs (including required ones) are set before props are first read, and nothing mounts on the server.
- **Errors.** Misuse (an unknown `outputs` key, decorator inputs, a call outside a component) throws while props are computed, inside React, so it reaches the bridge's error boundary and Angular's `ErrorHandler` like any render error.

## Consequences

- Composition over inheritance, testable in isolation, idiomatic `inject*()` style.
- Typing input fields against `ComponentProps<typeof X>` is the author's job (a schematic may generate it later; see backlog).
