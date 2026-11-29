---
keyword: AngularDataPage
---

React components rendered by a bridge (or `<react-component>`) can use Angular services, signals, RxJS streams and resources through hooks from `ngx-react-interop/react`.

```ts
import {
  useInject,
  useObservable,
  useResource,
  useSignal,
  useWritableSignal,
} from 'ngx-react-interop/react';
```

The hooks follow React's rules (call them at the top level of a component) and are StrictMode-safe. They work only inside React rendered by ngx-react-interop; elsewhere they throw a clear error.

## Dependency injection

`useInject(token)` works like `inject()`. Tokens are resolved from the bridge's **element injector**, so React sees:

- providers of the bridge component and of its Angular ancestors (component and route providers);
- application providers.

Use `useInject(token, { optional: true })` for optional tokens (`null` when missing), and `useInjector()` for the injector itself.

{{ NgDocActions.demo("DependencyInjectionDemo", { expanded: true }) }}

## Signals

`useSignal(signal)` returns the current value of any Angular signal (`signal`, `computed`, `input`, `model`) and re-renders when it changes. `useWritableSignal(signal)` also returns a setter, like `useState`: it accepts a value or an updater function. Signals can be passed to React as props.

Derive values in render (`useSignal(price) * quantity`) or with a `computed` in Angular code.

{{ NgDocActions.demo("SignalsDemo", { expanded: true }) }}

## Observables

`useObservable(source$, options?)` follows Angular's `toSignal`:

- without options, the value is `undefined` until the first emission;
- `{ initialValue }` is returned until the first emission;
- `{ requireSync: true }` reads the value a `BehaviorSubject` (or another replaying source) has right away. Do not use it with cold sources: they are subscribed twice.

Errors are thrown during render, so they reach the bridge's error boundary and Angular's `ErrorHandler`. A new Observable instance means a new subscription: keep sources stable (a service field, or a `computed` in the Angular component, as below).

{{ NgDocActions.demo("ObservablesDemo", { expanded: true }) }}

## Resources

`useResource(resource)` reads `resource()`, `rxResource()` and `httpResource()`. It returns the resource snapshot, narrowed by `status` (`value` unless the status is `'error'`, which has `error`), plus `isLoading` and `reload()`. Errors are returned, not thrown, so the component can show them.

{{ NgDocActions.demo("ResourcesDemo", { expanded: true }) }}
