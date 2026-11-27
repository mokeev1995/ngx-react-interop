import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TransferState } from '@angular/core';
import { createElement, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  ɵPortalRegistry as PortalRegistry,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { ReactMountScheduler } from './react-mount-scheduler';
import { SERVER_RENDERED_KEY, SSR_HOST_ATTRIBUTE } from './tokens';

function setup(serverRendered: boolean) {
  const handleError = vi.fn();
  TestBed.configureTestingModule({
    providers: [{ provide: ErrorHandler, useValue: { handleError } }],
  });
  if (serverRendered) TestBed.inject(TransferState).set(SERVER_RENDERED_KEY, true);
  return { scheduler: TestBed.inject(ReactMountScheduler), handleError };
}

describe('ReactMountScheduler', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('mounts synchronously without server-rendered state', () => {
    const { scheduler } = setup(false);
    const mount = vi.fn();
    scheduler.run(mount);
    expect(mount).toHaveBeenCalledTimes(1);
  });

  it('batches mounts into one microtask and one synchronous React commit while taking over', async () => {
    const { scheduler } = setup(true);
    const registry = new PortalRegistry<PortalEntry>();
    let renders = 0;
    function Counter() {
      useSyncExternalStore(registry.subscribe, registry.getSnapshot);
      renders++;
      return null;
    }
    // Not wrapped in act on purpose: the scheduler must commit by itself.
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const container = document.createElement('div');
    const root = createRoot(container);
    flushSync(() => root.render(createElement(Counter)));
    renders = 0;
    const mounts = Array.from({ length: 10 }, (_, i) =>
      vi.fn(() => void registry.add({ key: `k${i}`, node: null })),
    );
    mounts.forEach((mount) => scheduler.run(mount));
    mounts.forEach((mount) => expect(mount).not.toHaveBeenCalled());

    await Promise.resolve();

    mounts.forEach((mount) => expect(mount).toHaveBeenCalledTimes(1));
    expect(renders).toBe(1);
    flushSync(() => root.unmount());
    errorSpy.mockRestore();
  });

  it('mounts synchronously again once the application became stable', async () => {
    const { scheduler } = setup(true);
    await TestBed.inject((await import('@angular/core')).ApplicationRef).whenStable();
    await Promise.resolve();
    const mount = vi.fn();

    scheduler.run(mount);

    expect(mount).toHaveBeenCalledTimes(1);
  });

  it('always batches a host marked with the SSR attribute', async () => {
    const { scheduler } = setup(false);
    const host = document.createElement('div');
    host.setAttribute(SSR_HOST_ATTRIBUTE, '');
    const mount = vi.fn();

    scheduler.run(mount, host);
    expect(mount).not.toHaveBeenCalled();
    await Promise.resolve();

    expect(mount).toHaveBeenCalledTimes(1);
  });

  it('reports a failing mount and still runs the others', async () => {
    const { scheduler, handleError } = setup(true);
    const error = new Error('boom');
    const ok = vi.fn();
    scheduler.run(() => {
      throw error;
    });
    scheduler.run(ok);

    await Promise.resolve();

    expect(handleError).toHaveBeenCalledWith(error);
    expect(ok).toHaveBeenCalledTimes(1);
  });
});
