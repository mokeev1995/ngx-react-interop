import { DestroyRef, ElementRef, Injector, PLATFORM_ID, inject, type Signal } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { createElement, type ComponentType } from 'react';
import {
  useSignal,
  ɵInjectorContext as InjectorContext,
  ɵPortalRegistry as PortalRegistry,
  ɵReactScopes as ReactScopes,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { afterHostRender } from '../internal/after-host-render';
import { REACT_SERVER_RENDERING, SSR_HOST_ATTRIBUTE } from '../root/tokens';
import { injectParentScope } from '../scope/portal-host';
import { AngularNodes, type ParkedContent } from './angular-nodes';
import { ReactPropsAggregators } from './contribute-react-props';
import { ReactSlotAnchors } from './react-slot';

let nextKey = 0;
const TEXT_NODE = 3; // `Node` does not exist on the server

/**
 * Renders a React component, with props from a signal, as a portal into the current host element.
 * Must run in the injection context of a component.
 *
 * - The host is a scope (ADR 0008): bridges nested in its content render inside this component's
 *   React tree.
 * - Mounting waits for the first render (browser only): inputs are set and content is projected.
 *   The Angular nodes then in the host become `children` (unless there is no real content).
 * - The portal is removed when the host is destroyed.
 *
 * @internal shared by `injectReactComponent` and `<react-component>`.
 */
export function renderReactBridge(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: Signal<ComponentType<any>>,
  props: Signal<object>,
): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const parentOf = injectParentScope();
  const scopes = inject(ReactScopes);
  const injector = inject(Injector);
  const key = `nri-bridge-${nextKey++}`;
  const slotAnchors = inject(ReactSlotAnchors);
  const registry = new PortalRegistry<PortalEntry>();
  const serverRendering = isPlatformServer(inject(PLATFORM_ID))
    ? inject(REACT_SERVER_RENDERING, { optional: true })
    : null;
  if (serverRendering) {
    // Before the application is stable, so Angular does not annotate the bridge subtree for
    // hydration: the client re-creates it when React takes over (ADR 0013).
    host.setAttribute('ngSkipHydration', '');
    host.setAttribute(SSR_HOST_ATTRIBUTE, '');
  }
  const disposers = [scopes.register(host, registry)];
  const aggregators = inject(ReactPropsAggregators);
  aggregators.linkScope(registry, aggregators.forHost());

  afterHostRender(() => {
    const content = parkContent(
      host,
      registry,
      (node) => !slotAnchors.has(node) && isContent(node),
    );
    if (content) {
      serverRendering?.parked(host, content.parking);
      disposers.push(scopes.register(content.parking, registry));
    }
    // The bridge's element injector: React hooks see this component's providers too.
    const node = createElement(
      InjectorContext,
      { value: injector },
      createElement(BridgeNode, { component, props, content }),
    );
    disposers.push(parentOf(host).add({ key, node, container: host }));
  }, host);
  inject(DestroyRef).onDestroy(() => disposers.forEach((dispose) => dispose()));
}

/** Moves the host's content nodes into a fragment until React renders them; `undefined` if none. */
function parkContent(
  host: HTMLElement,
  registry: PortalRegistry<PortalEntry>,
  isContent: (node: Node) => boolean,
): ParkedContent | undefined {
  // `Array.from` and `appendChild` only: the server DOM has neither iterable lists nor `append()`.
  const nodes = Array.from(host.childNodes);
  if (!nodes.some(isContent)) {
    return undefined;
  }
  const parking = host.ownerDocument.createDocumentFragment();
  nodes.forEach((node) => parking.appendChild(node));
  return { parking, registry };
}

/** Whitespace-only text is not content. */
function isContent(node: Node): boolean {
  return node.nodeType !== TEXT_NODE || (node as Text).data.trim() !== '';
}

function BridgeNode({
  component,
  props,
  content,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: Signal<ComponentType<any>>;
  props: Signal<object>;
  content: ParkedContent | undefined;
}) {
  const Component = useSignal(component);
  const values = useSignal(props);
  const children = content ? createElement(AngularNodes, { parked: content }) : undefined;
  return createElement(Component, children ? { children, ...values } : values);
}
