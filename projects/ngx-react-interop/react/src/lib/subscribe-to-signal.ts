import { EnvironmentInjector, effect, untracked, type Injector, type Signal } from '@angular/core';

/**
 * Calls `onChange` (untracked) whenever the value of `source` differs from the last value seen.
 * The value at subscription time is the baseline, so a change made before the effect's first run
 * is still reported, while an unchanged value is not (callers read the current value themselves,
 * e.g. through `useSyncExternalStore` snapshots).
 *
 * Notifications run on Angular's effect schedule (during change detection), which in zoneless
 * apps is triggered automatically by the signal write. The effect is always a root effect (created
 * on the injector's `EnvironmentInjector`): React components mount and unmount independently of
 * Angular views, and must keep updating inside detached or OnPush-skipped views.
 *
 * @returns an unsubscribe function.
 * @internal
 */
export function subscribeToSignal<T>(
  source: Signal<T>,
  onChange: () => void,
  injector: Injector,
): () => void {
  let lastSeen = untracked(source);
  const ref = effect(
    () => {
      const value = source();
      if (Object.is(value, lastSeen)) {
        return;
      }
      lastSeen = value;
      untracked(onChange);
    },
    { injector: injector.get(EnvironmentInjector), manualCleanup: true },
  );
  return () => ref.destroy();
}
