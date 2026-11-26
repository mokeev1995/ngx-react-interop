import { untracked, type Signal, type WritableSignal } from '@angular/core';
import { useCallback, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react';
import { subscribeToSignal } from './subscribe-to-signal';
import { useInjector } from './use-inject';

/**
 * Reads an Angular signal (`signal`, `computed`, `input`, `model`, …) and re-renders when it
 * changes. Subscriptions follow React's lifecycle and are StrictMode-safe.
 *
 * Pass a stable signal (a field of a service or component), not one created during render.
 *
 * @example
 * ```tsx
 * const user = useSignal(inject(Session).user);
 * ```
 */
export function useSignal<T>(source: Signal<T>): T {
  const injector = useInjector();
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToSignal(source, onChange, injector),
    [source, injector],
  );
  const getSnapshot = () => untracked(source);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Like {@link useSignal} for a `WritableSignal` (or `model()`), plus a stable setter that accepts
 * a value or an updater function, like React's `useState`.
 *
 * @example
 * ```tsx
 * const [count, setCount] = useWritableSignal(counter.count);
 * return <Button onClick={() => setCount((c) => c + 1)}>{count}</Button>;
 * ```
 */
export function useWritableSignal<T>(source: WritableSignal<T>): [T, Dispatch<SetStateAction<T>>] {
  const value = useSignal(source);
  const set = useCallback(
    (action: SetStateAction<T>) => {
      if (typeof action === 'function') {
        source.update(action as (previous: T) => T);
      } else {
        source.set(action);
      }
    },
    [source],
  );
  return [value, set];
}
