---
name: add-react-hook
description: Add a React-side hook or component to ngx-react-interop/react (Angular DI, signals, RxJS, resource bridges). Use when extending the React-facing API.
---

# Add a React hook

Location: `projects/ngx-react-interop/react/src/lib/<name>.ts(x)`, exported from `react/src/public-api.ts`. This entry point never imports the core (ADR 0007).

1. **Spec first** (`<name>.spec.tsx`, `@testing-library/react` `renderHook`), always covering:
   - initial value / synchronous snapshot;
   - update → re-render (wrap in `act`);
   - unsubscribe on unmount (no leaked Angular `effect`/subscription);
   - `<StrictMode>` double mount/unmount;
   - missing injector context → clear error message (`useInjector()` provides it);
   - types, with `expectTypeOf` when inference matters (overloads, options).

   Wrap with `withInjector()` from `projects/ngx-react-interop/test/with-injector.tsx`.

2. **Implementation rules:**
   - external stores → `useSyncExternalStore`; snapshots read with `untracked()`;
   - reuse `subscribeToSignal` / existing primitives (DRY); the injector comes from `useInjector()`;
   - mirror Angular semantics and naming where they exist (`useObservable` options = `toSignal` options).
3. **TSDoc** with an `@example`. Add a story using it with MUI (`write-docs` skill).
