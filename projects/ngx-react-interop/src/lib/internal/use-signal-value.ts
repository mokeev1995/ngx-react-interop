import { untracked, type Injector, type Signal } from '@angular/core';
import { useCallback, useSyncExternalStore } from 'react';
import { subscribeToSignal } from './subscribe-to-signal';

/**
 * Reads an Angular signal from React and re-renders when it changes.
 * Internal primitive; the public `useSignal` (ngx-react-interop/react) builds on it.
 */
export function useSignalValue<T>(source: Signal<T>, injector: Injector): T {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToSignal(source, onChange, injector),
    [source, injector],
  );
  const getSnapshot = () => untracked(source);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
