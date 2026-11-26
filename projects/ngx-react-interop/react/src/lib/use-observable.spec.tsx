import { renderHook } from '@testing-library/react';
import { act, Component, type ReactNode } from 'react';
import { BehaviorSubject, Observable, Subject, throwError } from 'rxjs';
import { render } from '@testing-library/react';
import { useObservable } from './use-observable';

describe('useObservable', () => {
  it('returns undefined until the first value, then each new value', () => {
    const source = new Subject<number>();
    const { result } = renderHook(() => useObservable(source));
    expect(result.current).toBeUndefined();

    act(() => source.next(1));
    expect(result.current).toBe(1);
    act(() => source.next(2));
    expect(result.current).toBe(2);
  });

  it('returns the initial value until the first emission', () => {
    const source = new Subject<number>();
    const { result } = renderHook(() => useObservable(source, { initialValue: 0 }));
    expect(result.current).toBe(0);

    act(() => source.next(5));
    expect(result.current).toBe(5);
  });

  it('reads a synchronous value on the first render with requireSync', () => {
    const source = new BehaviorSubject('current');
    const renders: string[] = [];
    renderHook(() => renders.push(useObservable(source, { requireSync: true })));
    expect(renders[0]).toBe('current');
  });

  it('throws on the first render when requireSync gets no synchronous value', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useObservable(new Subject(), { requireSync: true }))).toThrow(
      /requireSync/,
    );
  });

  it('throws a synchronous error of a requireSync source on the first render', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const source = throwError(() => new Error('failed on subscribe'));
    expect(() => renderHook(() => useObservable(source, { requireSync: true }))).toThrow(
      'failed on subscribe',
    );
  });

  it('keeps the last value after completion', () => {
    const source = new Subject<number>();
    const { result } = renderHook(() => useObservable(source));
    act(() => {
      source.next(3);
      source.complete();
    });
    expect(result.current).toBe(3);
  });

  it('throws observable errors during render, to the nearest error boundary', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const source = new Subject<number>();
    function Probe() {
      return <span>{useObservable(source)}</span>;
    }
    const { container } = render(
      <Boundary>
        <Probe />
      </Boundary>,
    );

    act(() => source.error(new Error('stream failed')));

    expect(container.textContent).toBe('caught: stream failed');
  });

  it('unsubscribes on unmount, symmetrically in StrictMode', () => {
    let active = 0;
    const source = new Observable<number>(() => {
      active++;
      return () => active--;
    });
    const { unmount } = renderHook(() => useObservable(source), { reactStrictMode: true });
    expect(active).toBe(1);

    unmount();
    expect(active).toBe(0);
  });
});

describe('useObservable types', () => {
  it('infers the value type from the source and the options', () => {
    const source = new Subject<number>();
    renderHook(() => {
      expectTypeOf(useObservable(source)).toEqualTypeOf<number | undefined>();
      expectTypeOf(useObservable(source, { initialValue: 0 })).toEqualTypeOf<number>();
      expectTypeOf(useObservable(source, { initialValue: null })).toEqualTypeOf<number | null>();
      expectTypeOf(
        useObservable(new BehaviorSubject('x'), { requireSync: true }),
      ).toEqualTypeOf<string>();
    });
  });
});

class Boundary extends Component<{ children?: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    return this.state.error ? `caught: ${this.state.error.message}` : this.props.children;
  }
}
