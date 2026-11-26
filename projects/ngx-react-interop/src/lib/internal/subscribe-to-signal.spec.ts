import { EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { subscribeToSignal } from './subscribe-to-signal';

describe('subscribeToSignal', () => {
  it('notifies after the signal changes, not synchronously on subscribe', () => {
    const source = signal(1);
    const onChange = vi.fn();
    subscribeToSignal(source, onChange, TestBed.inject(EnvironmentInjector));

    TestBed.tick();
    expect(onChange).not.toHaveBeenCalled();

    source.set(2);
    TestBed.tick();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('reports a change made before the first effect run (subscription race)', () => {
    const source = signal(1);
    const onChange = vi.fn();
    subscribeToSignal(source, onChange, TestBed.inject(EnvironmentInjector));

    source.set(2);
    TestBed.tick();

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('stops notifying after unsubscribe', () => {
    const source = signal(1);
    const onChange = vi.fn();
    const unsubscribe = subscribeToSignal(source, onChange, TestBed.inject(EnvironmentInjector));
    TestBed.tick();

    unsubscribe();
    source.set(2);
    TestBed.tick();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not track signals read inside the callback', () => {
    const source = signal(1);
    const other = signal('x');
    const onChange = vi.fn(() => other());
    subscribeToSignal(source, onChange, TestBed.inject(EnvironmentInjector));
    TestBed.tick();
    source.set(2);
    TestBed.tick();

    other.set('y');
    TestBed.tick();

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
