import { computed, signal } from '@angular/core';
import { renderHook } from '@testing-library/react';
import { flush } from '../../../test/act';
import { withInjector } from '../../../test/with-injector';
import { useSignal, useWritableSignal } from './use-signal';

describe('useSignal', () => {
  it('returns the current value and re-renders when the signal changes', async () => {
    const source = signal('a');
    const { result } = renderHook(() => useSignal(source), { wrapper: withInjector() });
    expect(result.current).toBe('a');

    source.set('b');
    await flush();

    expect(result.current).toBe('b');
  });

  it('works with computed signals', async () => {
    const count = signal(1);
    const doubled = computed(() => count() * 2);
    const { result } = renderHook(() => useSignal(doubled), { wrapper: withInjector() });

    count.set(5);
    await flush();

    expect(result.current).toBe(10);
  });

  it('stops re-rendering after unmount (StrictMode double mount included)', async () => {
    const source = signal('a');
    let renders = 0;
    const { unmount } = renderHook(
      () => {
        renders++;
        return useSignal(source);
      },
      { wrapper: withInjector() },
    );
    unmount();
    const rendersAtUnmount = renders;

    source.set('b');
    await flush();

    expect(renders).toBe(rendersAtUnmount);
  });
});

describe('useWritableSignal', () => {
  it('returns the value and a setter that writes the signal', async () => {
    const source = signal(1);
    const { result } = renderHook(() => useWritableSignal(source), { wrapper: withInjector() });

    result.current[1](2);
    await flush();
    expect(source()).toBe(2);
    expect(result.current[0]).toBe(2);

    result.current[1]((value) => value + 10);
    await flush();
    expect(result.current[0]).toBe(12);
  });

  it('keeps the setter identity stable across renders', async () => {
    const source = signal(1);
    const { result } = renderHook(() => useWritableSignal(source), { wrapper: withInjector() });
    const setter = result.current[1];

    source.set(3);
    await flush();

    expect(result.current[1]).toBe(setter);
  });
});
