import { ApplicationRef, ErrorHandler, Injectable, TransferState, inject } from '@angular/core';
import { flushSync } from 'react-dom';
import { SERVER_RENDERED_KEY, SSR_HOST_ATTRIBUTE } from './tokens';

/**
 * Commits React mounts synchronously while the client takes over server-rendered markup, so no
 * frame is painted between Angular clearing a bridge host and React filling it (ADR 0013).
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class ReactMountScheduler {
  private readonly errorHandler = inject(ErrorHandler);
  private takeover = inject(TransferState).get(SERVER_RENDERED_KEY, false);
  private queue: (() => void)[] = [];

  constructor() {
    if (this.takeover) {
      void inject(ApplicationRef)
        .whenStable()
        .then(() => (this.takeover = false));
    }
  }

  /** Runs `mount` now, or in the next synchronous batch while taking over server markup. */
  run(mount: () => void, host?: Element): void {
    if (!this.takeover && !host?.hasAttribute(SSR_HOST_ATTRIBUTE)) {
      mount();
      return;
    }
    this.queue.push(mount);
    if (this.queue.length === 1) {
      queueMicrotask(() => {
        const batch = this.queue;
        this.queue = [];
        flushSync(() => batch.forEach((item) => this.safely(item)));
      });
    }
  }

  private safely(mount: () => void): void {
    try {
      mount();
    } catch (error) {
      this.errorHandler.handleError(error);
    }
  }
}
