import { Injectable, InjectionToken, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderHook } from '@testing-library/react';
import { withInjector } from '../../../test/with-injector';
import { useInject, useInjector } from './use-inject';

@Injectable({ providedIn: 'root' })
class Greeter {
  greet(name: string): string {
    return `hello ${name}`;
  }
}
const GREETING = new InjectionToken<string>('GREETING');
const MISSING = new InjectionToken<string>('MISSING');

describe('useInjector', () => {
  it('returns the injector of the surrounding bridge', () => {
    const injector = Injector.create({ providers: [], parent: TestBed.inject(Injector) });
    const { result } = renderHook(() => useInjector(), { wrapper: withInjector(injector) });
    expect(result.current).toBe(injector);
  });

  it('throws a helpful error outside of a bridge', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useInjector())).toThrow(
      /inside a component rendered by ngx-react-interop/,
    );
  });
});

describe('useInject', () => {
  it('resolves services and injection tokens', () => {
    const injector = Injector.create({
      providers: [{ provide: GREETING, useValue: 'hi' }],
      parent: TestBed.inject(Injector),
    });
    const { result } = renderHook(() => [useInject(Greeter).greet('Ann'), useInject(GREETING)], {
      wrapper: withInjector(injector),
    });
    expect(result.current).toEqual(['hello Ann', 'hi']);
  });

  it('returns null for a missing optional token', () => {
    const { result } = renderHook(() => useInject(MISSING, { optional: true }), {
      wrapper: withInjector(),
    });
    expect(result.current).toBeNull();
  });

  it('throws for a missing required token', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useInject(MISSING), { wrapper: withInjector() })).toThrow(
      /MISSING/,
    );
  });

  it('returns the same instance across renders', () => {
    const { result, rerender } = renderHook(() => useInject(Greeter), { wrapper: withInjector() });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
