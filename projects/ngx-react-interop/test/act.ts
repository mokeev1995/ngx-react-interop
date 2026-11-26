import { TestBed } from '@angular/core/testing';
import { act } from 'react';

/** Flushes Angular (effects, change detection) and React (scheduled renders) inside `act()`. */
export async function flush(): Promise<void> {
  await act(async () => {
    TestBed.tick();
    await Promise.resolve();
  });
}
