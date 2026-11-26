import { EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderHook } from '@testing-library/react';
import { flush } from '../../../test/act';
import { useSignalValue } from './use-signal-value';

describe('useSignalValue (internal)', () => {
  it('returns the current value and re-renders when the signal changes', async () => {
    const source = signal('a');
    const { result } = renderHook(() =>
      useSignalValue(source, TestBed.inject(EnvironmentInjector)),
    );
    expect(result.current).toBe('a');

    source.set('b');
    await flush();

    expect(result.current).toBe('b');
  });

  it('unsubscribes on unmount', async () => {
    const source = signal('a');
    let renders = 0;
    const { unmount } = renderHook(() => {
      renders++;
      return useSignalValue(source, TestBed.inject(EnvironmentInjector));
    });
    unmount();
    const rendersAtUnmount = renders;

    source.set('b');
    await flush();

    expect(renders).toBe(rendersAtUnmount);
  });
});
