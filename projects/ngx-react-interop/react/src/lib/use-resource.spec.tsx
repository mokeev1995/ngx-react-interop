import {
  Injector,
  computed,
  resource,
  signal,
  type Resource,
  type ResourceSnapshot,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderHook } from '@testing-library/react';
import { flush } from '../../../test/act';
import { withInjector } from '../../../test/with-injector';
import { useResource } from './use-resource';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Lets the resource's promise chain settle, then flushes Angular and React. */
async function settled() {
  await new Promise((resolve) => setTimeout(resolve));
  await flush();
}

describe('useResource', () => {
  function setup() {
    const query = signal('a');
    let pending = deferred<string>();
    const loads: string[] = [];
    const ref = resource({
      params: () => query(),
      loader: ({ params }) => {
        loads.push(params);
        pending = deferred<string>();
        return pending.promise;
      },
      injector: TestBed.inject(Injector),
    });
    const { result } = renderHook(() => useResource(ref), { wrapper: withInjector() });
    return { query, ref, result, loads, settle: () => pending };
  }

  it('reports loading, then the resolved value', async () => {
    const { result, settle } = setup();
    await flush();
    expect(result.current).toMatchObject({ status: 'loading', isLoading: true, value: undefined });

    settle().resolve('A');
    await settled();

    expect(result.current).toMatchObject({ status: 'resolved', isLoading: false, value: 'A' });
  });

  it('reports errors without throwing', async () => {
    const { result, settle } = setup();
    await flush();

    settle().reject(new Error('offline'));
    await settled();

    expect(result.current.status).toBe('error');
    expect(result.current.status === 'error' && result.current.error.message).toBe('offline');
    expect(result.current.isLoading).toBe(false);
  });

  it('reloads on demand and keeps the previous value while reloading', async () => {
    const { result, settle, loads } = setup();
    await flush();
    settle().resolve('A');
    await settled();

    flushReload(result.current.reload);
    await flush();

    expect(loads).toEqual(['a', 'a']);
    expect(result.current).toMatchObject({ status: 'reloading', isLoading: true, value: 'A' });
  });

  it('follows Angular params changes', async () => {
    const { result, settle, query } = setup();
    await flush();
    settle().resolve('A');
    await settled();

    query.set('b');
    await flush();
    settle().resolve('B');
    await settled();

    expect(result.current).toMatchObject({ status: 'resolved', value: 'B' });
  });
});

function flushReload(reload: () => boolean) {
  expect(reload()).toBe(true);
}

describe('useResource with a resource that cannot reload', () => {
  it('returns false from reload', () => {
    const snapshot = signal<ResourceSnapshot<string>>({ status: 'resolved', value: 'x' });
    // A minimal Resource without reload(); real read-only views still delegate reload().
    const readOnly: Resource<string> = {
      snapshot,
      value: signal('x'),
      status: computed(() => snapshot().status),
      error: signal(undefined),
      isLoading: signal(false),
      hasValue: (() => true) as Resource<string>['hasValue'],
    };
    const { result } = renderHook(() => useResource(readOnly), { wrapper: withInjector() });

    expect(result.current).toMatchObject({ status: 'resolved', value: 'x', isLoading: false });
    expect(result.current.reload()).toBe(false);
  });
});
