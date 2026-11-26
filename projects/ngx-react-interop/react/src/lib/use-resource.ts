import type { Resource, ResourceSnapshot, WritableResource } from '@angular/core';
import { useMemo } from 'react';
import { useSignal } from './use-signal';

/**
 * The state of an Angular resource for React: the resource snapshot (narrow on `status`: `value`
 * is available unless the status is `'error'`, which has `error`), plus `isLoading` and `reload`.
 */
export type ReactResource<T> = ResourceSnapshot<T> & {
  /** `true` while the status is `'loading'` or `'reloading'`. */
  readonly isLoading: boolean;
  /**
   * Re-runs the loader. Returns `false` when nothing was reloaded, including for read-only
   * resources that have no `reload()`.
   */
  readonly reload: () => boolean;
};

/**
 * Reads an Angular `resource()`, `rxResource()` or `httpResource()` in React, re-rendering as its
 * status and value change. Errors are returned (status `'error'`), not thrown, so the component
 * decides how to show them.
 *
 * @example
 * ```tsx
 * const users = useResource(useInject(UserDirectory).users);
 * if (users.status === 'error') return <Alert severity="error">{users.error.message}</Alert>;
 * if (users.isLoading && !users.value) return <Skeleton />;
 * return <UserList users={users.value ?? []} onRefresh={users.reload} />;
 * ```
 */
export function useResource<T>(resource: Resource<T>): ReactResource<T> {
  const snapshot = useSignal(resource.snapshot);
  return useMemo(
    () => ({
      ...snapshot,
      isLoading: snapshot.status === 'loading' || snapshot.status === 'reloading',
      reload: () => ('reload' in resource ? (resource as WritableResource<T>).reload() : false),
    }),
    [snapshot, resource],
  );
}
