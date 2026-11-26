import { ApplicationRef, type ViewRef } from '@angular/core';
import { useLayoutEffect, useRef, useState, type DependencyList, type ReactNode } from 'react';
import { PortalRegistry } from './portal-registry';
import { ReactScopes } from './react-scopes';
import { ScopeOutlet, type PortalEntry } from './scope-outlet';
import { useInject } from './use-inject';

/** An Angular view created for React, and the DOM nodes to place. */
export interface AngularViewMount<V extends ViewRef> {
  readonly view: V;
  readonly nodes: readonly Node[];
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
  const [registry] = useState(() => new PortalRegistry<PortalEntry>());
  const container = useRef<HTMLSpanElement | null>(null);
  const current = useRef<M | null>(null);

  useLayoutEffect(() => {
    const element = container.current as HTMLSpanElement;
    const unregister = scopes.register(element, registry);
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
  }, [appRef, scopes, registry, ...deps]);

  const element = (
    <span ref={container} style={{ display: 'contents' }} data-nri-view="">
      <ScopeOutlet registry={registry} />
    </span>
  );
  return { element, getMount: () => current.current };
}
