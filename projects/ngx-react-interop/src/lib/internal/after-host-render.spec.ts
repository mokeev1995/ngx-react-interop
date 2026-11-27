import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { REACT_SERVER_RENDERING, type ReactServerRendering } from '../root/tokens';
import { afterHostRender } from './after-host-render';

@Component({ selector: 'app-probe', template: '' })
class Probe {
  static mount: () => void;
  constructor() {
    afterHostRender(Probe.mount);
  }
}

describe('afterHostRender', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('mounts in the browser after the first render', () => {
    Probe.mount = vi.fn();
    const fixture = TestBed.createComponent(Probe);
    expect(Probe.mount).not.toHaveBeenCalled();

    fixture.detectChanges();

    expect(Probe.mount).toHaveBeenCalledTimes(1);
  });

  it('never mounts on the server when server rendering is off', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    Probe.mount = vi.fn();
    TestBed.createComponent(Probe).detectChanges();

    expect(Probe.mount).not.toHaveBeenCalled();
  });

  it('queues the mount on the server when server rendering is on', () => {
    const queueMount = vi.fn();
    const rendering: ReactServerRendering = { queueMount, parked: vi.fn(), flushMounts: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: REACT_SERVER_RENDERING, useValue: rendering },
      ],
    });
    Probe.mount = vi.fn();
    TestBed.createComponent(Probe).detectChanges();

    expect(queueMount).toHaveBeenCalledWith(Probe.mount);
    expect(Probe.mount).not.toHaveBeenCalled();
  });
});
