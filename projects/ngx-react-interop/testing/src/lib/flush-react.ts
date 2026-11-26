import { TestBed } from '@angular/core/testing';
import { act } from 'react';

/**
 * Flushes Angular (effects, change detection, render hooks) and React (scheduled renders) inside
 * `act()`. Runs a few rounds, because work cascades: a bridge mounted by React (e.g. inside a slot
 * template) registers its own render hook, which needs another Angular tick, then another React
 * render. Call it after creating a component or changing a signal and before asserting on the DOM.
 *
 * @param rounds - how many Angular-then-React rounds to run (default 3).
 */
export async function flushReact(rounds = 3): Promise<void> {
  for (let round = 0; round < rounds; round++) {
    await act(async () => {
      TestBed.tick();
      await Promise.resolve();
    });
  }
}
