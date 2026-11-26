import { useMemo, useSyncExternalStore } from 'react';
import type { Observable } from 'rxjs';

type State<T> =
  | { readonly kind: 'value'; readonly value: T }
  | { readonly kind: 'error'; readonly error: unknown };

/** Options of {@link useObservable}: an initial value, or a source that emits synchronously. */
export type UseObservableOptions<U> =
  | { readonly initialValue: U; readonly requireSync?: never }
  | { readonly requireSync: true; readonly initialValue?: never };

/**
 * Reads the latest value of an RxJS Observable (including subjects) and re-renders on each
 * emission, with the semantics of Angular's `toSignal`:
 *
 * - by default the value is `undefined` until the first emission;
 * - `{ initialValue }` is returned until the first emission;
 * - `{ requireSync: true }` reads the value the source emits synchronously on subscribe
 *   (`BehaviorSubject`, `shareReplay`, …) on the first render, and throws if there is none.
 *   Use it with hot or replaying sources only: the source is probed once, then subscribed.
 *
 * Errors are thrown during render, so they reach the nearest error boundary (and Angular's
 * `ErrorHandler` inside a bridge). After completion the last value stays. The subscription follows
 * the component's lifecycle and is StrictMode-safe. Pass a stable source, not one created during
 * render.
 *
 * @example
 * ```tsx
 * const progress = useObservable(upload.progress$, { initialValue: 0 });
 * return <LinearProgress variant="determinate" value={progress} />;
 * ```
 */
export function useObservable<T>(source: Observable<T>): T | undefined;
export function useObservable<T>(source: Observable<T>, options: { readonly requireSync: true }): T;
export function useObservable<T, U = T>(
  source: Observable<T>,
  options: { readonly initialValue: U },
): T | U;
export function useObservable<T, U>(
  source: Observable<T>,
  options?: UseObservableOptions<U>,
): T | U | undefined {
  // Options are read when the source changes, like toSignal reads them once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const store = useMemo(() => createObservableStore(source, options), [source]);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  if (state.kind === 'error') {
    throw state.error;
  }
  return state.value;
}

function createObservableStore<T, U>(
  source: Observable<T>,
  options: UseObservableOptions<U> | undefined,
) {
  let state: State<T | U | undefined> = options?.requireSync
    ? probeSync(source)
    : { kind: 'value', value: options?.initialValue };

  return {
    getSnapshot: () => state,
    subscribe: (onChange: () => void) => {
      const subscription = source.subscribe({
        next: (value) => {
          if (state.kind === 'value' && Object.is(state.value, value)) return;
          state = { kind: 'value', value };
          onChange();
        },
        error: (error: unknown) => {
          state = { kind: 'error', error };
          onChange();
        },
      });
      return () => subscription.unsubscribe();
    },
  };
}

/** The last state a source reaches synchronously on subscribe. */
function probeSync<T>(source: Observable<T>): State<T> {
  let state: State<T> | undefined;
  source
    .subscribe({
      next: (value) => (state = { kind: 'value', value }),
      error: (error: unknown) => (state = { kind: 'error', error }),
    })
    .unsubscribe();
  if (!state) {
    throw new Error(
      'useObservable: `requireSync` is set, but the source did not emit synchronously on subscribe.',
    );
  }
  return state;
}
