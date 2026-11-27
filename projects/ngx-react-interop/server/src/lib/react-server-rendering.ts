import { DOCUMENT } from '@angular/common';
import { ErrorHandler, Injectable, TransferState, inject } from '@angular/core';
import {
  ɵSERVER_RENDERED_KEY as SERVER_RENDERED_KEY,
  type ɵReactServerRendering as ServerRenderingQueue,
} from 'ngx-react-interop';
import type { ɵServerRenderState as ServerRenderState } from 'ngx-react-interop/react';
import { REACT_SERVER_OPTIONS } from './options';
import { ReactServerRoot } from './react-server-root';
import { stitchServerMarkup } from './stitch-server-markup';
import { moveChildren } from './dom';

/**
 * Collects the mounts of bridges during the Angular render and, in `BEFORE_APP_SERIALIZED`,
 * renders the React tree and stitches it into the document (ADR 0013).
 *
 * @internal
 */
@Injectable()
export class ReactServerRendering implements ServerRenderingQueue {
  private readonly transferState = inject(TransferState);
  private readonly errorHandler = inject(ErrorHandler);
  private readonly document = inject(DOCUMENT);
  private readonly root = inject(ReactServerRoot);
  private readonly options = inject(REACT_SERVER_OPTIONS);
  private mounts: (() => void)[] = [];
  private readonly parkedContent: { host: Element; parking: DocumentFragment }[] = [];
  private hadMounts = false;

  queueMount(mount: () => void): void {
    if (!this.hadMounts) {
      this.hadMounts = true;
      // Now, not in render(): the TransferState serializer may run before our callback.
      this.transferState.set(SERVER_RENDERED_KEY, true);
    }
    this.mounts.push(mount);
  }

  parked(host: Element, parking: DocumentFragment): void {
    this.parkedContent.push({ host, parking });
  }

  flushMounts(): void {
    const batch = this.mounts;
    this.mounts = [];
    for (const mount of batch) {
      try {
        mount();
      } catch (error) {
        this.report(error);
      }
    }
  }

  /** Runs the server render pass. Never throws: failures go to the `ErrorHandler`. */
  async render(): Promise<void> {
    if (!this.hadMounts) {
      return;
    }
    try {
      this.flushMounts();
      const state: ServerRenderState = {
        containers: new Map(),
        contents: new Map(),
        views: new Map(),
        flushMounts: () => this.flushMounts(),
        document: this.document,
      };
      const html = await this.root.renderToHtml(state, this.options.timeout, (error) =>
        this.report(error),
      );
      const scratch = this.document.createElement('div');
      scratch.innerHTML = html;
      stitchServerMarkup(scratch, state, this.document);
    } catch (error) {
      this.report(error);
    } finally {
      this.returnParkedContent();
    }
  }

  /** Content React did not take stays in its host, as without server rendering. */
  private returnParkedContent(): void {
    for (const { host, parking } of this.parkedContent) {
      moveChildren(parking, host);
    }
  }

  private report(error: unknown): void {
    this.errorHandler.handleError(error);
  }
}
