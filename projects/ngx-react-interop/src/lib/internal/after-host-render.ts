import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { ReactMountScheduler } from '../root/react-mount-scheduler';
import { REACT_SERVER_RENDERING } from '../root/tokens';

/**
 * Runs `mount` once the host is rendered: in the browser after the next Angular render (through
 * the takeover scheduler), on the server in the server render pass (when
 * `provideReactInteropServer` is used), otherwise never. Call in an injection context.
 *
 * @internal every bridge, scope and slot mounts through this function, never `afterNextRender`.
 */
export function afterHostRender(mount: () => void, host?: Element): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    inject(REACT_SERVER_RENDERING, { optional: true })?.queueMount(mount);
    return;
  }
  const scheduler = inject(ReactMountScheduler);
  afterNextRender(() => scheduler.run(mount, host));
}
