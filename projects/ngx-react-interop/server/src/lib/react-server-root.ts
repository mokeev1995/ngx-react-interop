import { EnvironmentInjector, Injectable, inject } from '@angular/core';
import {
  ɵPortalRegistry as PortalRegistry,
  ɵServerRenderContext as ServerRenderContext,
  type ɵPortalEntry as PortalEntry,
  type ɵServerRenderState as ServerRenderState,
} from 'ngx-react-interop/react';
import { ɵcreateRootTree as createRootTree } from 'ngx-react-interop';
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { readStream } from './read-stream';

/**
 * The root of the server: top-level bridges add their entries here, and the whole tree is
 * rendered to HTML in one `prerender` pass. There is no `createRoot` and no DOM container.
 *
 * @internal
 */
@Injectable()
export class ReactServerRoot {
  private readonly injector = inject(EnvironmentInjector);
  private readonly registry = new PortalRegistry<PortalEntry>();

  /** Renders `entry` in the server tree. */
  add(entry: PortalEntry): () => void {
    return this.registry.add(entry);
  }

  /**
   * Renders the tree, waiting for Suspense data. After `timeout` ms pending boundaries render
   * their fallback.
   */
  async renderToHtml(
    state: ServerRenderState,
    timeout: number,
    onError: (error: unknown) => void,
  ): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        controller.abort(
          new Error(`ngx-react-interop: server render timed out after ${timeout} ms`),
        ),
      timeout,
    );
    try {
      const tree = createElement(
        ServerRenderContext,
        { value: state },
        createRootTree(this.injector, this.registry),
      );
      const { prelude } = await prerender(tree, { signal: controller.signal, onError });
      return await readStream(prelude);
    } finally {
      clearTimeout(timer);
    }
  }
}
