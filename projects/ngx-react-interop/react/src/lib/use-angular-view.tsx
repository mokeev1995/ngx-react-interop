import { ApplicationRef, type ViewRef } from '@angular/core';
import {
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type DependencyList,
  type ReactNode,
} from 'react';
import { PortalRegistry } from './portal-registry';
import { ReactScopes } from './react-scopes';
import { ScopeOutlet, type PortalEntry } from './scope-outlet';
import { ServerRenderContext, type ServerRenderState } from './server-render-context';
import { useInject } from './use-inject';

/** An Angular view created for React, and the DOM nodes to place. */
export interface AngularViewMount<V extends ViewRef> {
  readonly view: V;
  readonly nodes: readonly Node[];
}

/** Registry of the scope a server-created view container represents (see `createServerView`). */
const serverRegistries = new WeakMap<Element, PortalRegistry<PortalEntry>>();

/**
 * Server render pass (ADR 0013): React does not run effects there, so the view is created while
 * rendering, once per position (`id`; Suspense retries render the same position again), and its
 * container is stitched into the `data-nri-view-id` span afterwards.
 */
function createServerView<M extends AngularViewMount<ViewRef>>(
  server: ServerRenderState,
  id: string,
  appRef: ApplicationRef,
  scopes: ReactScopes,
  create: () => M,
): PortalRegistry<PortalEntry> {
  let container = server.views.get(id);
  if (!container) {
    container = server.document.createElement('span');
    const registry = new PortalRegistry<PortalEntry>();
    serverRegistries.set(container, registry);
    scopes.register(container, registry);
    const mounted = create();
    appRef.attachView(mounted.view);
    // `appendChild` only: the server DOM has no `append()`.
    mounted.nodes.forEach((node) => container?.appendChild(node));
    mounted.view.detectChanges();
    server.flushMounts(); // nested bridges add their entries to `registry`
    server.views.set(id, container);
  }
  return serverRegistries.get(container) as PortalRegistry<PortalEntry>;
}

/**
 * Mounts an Angular view inside React (ADR 0008): creates it in a layout effect, attaches it to
 * `ApplicationRef` (so change detection reaches it), moves its nodes into a `display: contents`
 * container and destroys it on unmount (StrictMode-safe). The container is a scope: bridges inside
 * the view render at this position of the React tree.
 *
 * @returns the element to render and a getter for the current mount (`null` while unmounted).
 * @internal shared by `AngularTemplate` and `AngularComponent`.
 */
export function useAngularView<M extends AngularViewMount<ViewRef>>(
  create: () => M,
  deps: DependencyList,
): { readonly element: ReactNode; readonly getMount: () => M | null } {
  const appRef = useInject(ApplicationRef);
  const scopes = useInject(ReactScopes);
  const [clientRegistry] = useState(() => new PortalRegistry<PortalEntry>());
  const server = use(ServerRenderContext);
  const id = useId();
  const registry = server ? createServerView(server, id, appRef, scopes, create) : clientRegistry;
  const container = useRef<HTMLSpanElement | null>(null);
  const current = useRef<M | null>(null);

  useLayoutEffect(() => {
    const element = container.current as HTMLSpanElement;
    const unregister = scopes.register(element, clientRegistry);
    const mounted = create();
    appRef.attachView(mounted.view);
    element.append(...mounted.nodes);
    mounted.view.detectChanges();
    current.current = mounted;
    return () => {
      current.current = null;
      appRef.detachView(mounted.view);
      mounted.view.destroy();
      unregister();
    };
    // `create` is re-run exactly when the caller's deps change, like useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appRef, scopes, clientRegistry, ...deps]);

  const element = (
    <span
      ref={container}
      style={{ display: 'contents' }}
      data-nri-view=""
      data-nri-view-id={server ? id : undefined}
    >
      <ScopeOutlet registry={registry} />
    </span>
  );
  return { element, getMount: () => current.current };
}
