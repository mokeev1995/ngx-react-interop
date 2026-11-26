# 0007 — React hooks and the `/react` entry point

**Status:** Accepted · 2026-11-26

## Context

React code inside bridges needs Angular DI, signals, RxJS streams and `resource()` data. The core entry point already renders React and subscribes to signals internally (`subscribeToSignal`, `useSignalValue`). The hooks must share that primitive (DRY), and the core must not duplicate React context objects: two copies of a context would silently break `useInject`.

## Decision

- **Dependency direction:** `ngx-react-interop/react` is self-contained (React side only, no import of the core). The core imports it by package name. `subscribeToSignal` moves to `/react`, and the core renders through the public `useSignal` (dogfooding).
- **Injector context:** a React context holding an Angular `Injector`. The shared root provides the environment injector; every bridge portal provides the bridge host's **element injector**, so hooks see the bridge's component providers, its ancestors' providers and the environment. It is exported as `ɵInjectorContext` (needed by the core and by test helpers, not by apps).
- **Hooks:** `useInjector`, `useInject(token, { optional })`, `useSignal`, `useWritableSignal` (React-style setter with updater functions), `useObservable(source, { initialValue } | { requireSync })` (semantics of `toSignal`), `useResource(resource)` (the resource snapshot plus `isLoading` and `reload`).
- **Signal subscriptions** always create root effects on the injector's `EnvironmentInjector`, never view effects. React mount and unmount timing is independent of Angular views.
- **Errors** from observables and resources are thrown during render, so they reach the bridge's error boundary and Angular `ErrorHandler`.

- **No `useComputed`.** The planned `useComputed(fn, deps)` would need a caller-supplied dependency list, which the React Compiler lint rules reject (`react-hooks/use-memo`). Deriving in render from `useSignal` values (`useSignal(price) * quantity`) or with a `computed` in the Angular service covers the same need (YAGNI).

## Consequences

- One React context object, shared by core and hooks (verified on the built package: the core imports `ngx-react-interop/react`, nothing is inlined).
- Sources passed to `useSignal`, `useObservable` and `useResource` must be stable (from a service, a component field, or `useMemo`): a new source each render resubscribes each render.
- `useObservable(..., { requireSync: true })` probes the source synchronously, then subscribes for updates. A cold source runs twice, so `requireSync` is documented for hot or replaying sources (`BehaviorSubject`, `shareReplay`), as in Angular's `toSignal`.
