import {
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  type Signal,
} from '@angular/core';
import { createElement, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import {
  useSignal,
  ɵInjectorContext as InjectorContext,
  ɵPortalRegistry as PortalRegistry,
  ɵReactScopes as ReactScopes,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { ReactRootRenderer } from '../root/react-root-renderer';
import { AngularNodes, type ParkedContent } from './angular-nodes';
import { ReactPropsAggregators } from './contribute-react-props';
import { ReactSlotAnchors } from './react-slot';

let nextKey = 0;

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
  const renderer = inject(ReactRootRenderer);
  const scopes = inject(ReactScopes);
  const injector = inject(Injector);
  const key = `nri-bridge-${nextKey++}`;
  const slotAnchors = inject(ReactSlotAnchors);
  const registry = new PortalRegistry<PortalEntry>();
  const disposers = [scopes.register(host, registry)];
  const aggregators = inject(ReactPropsAggregators);
  aggregators.linkScope(registry, aggregators.forHost());

  afterNextRender(() => {
    const content = parkContent(
      host,
      registry,
      (node) => !slotAnchors.has(node) && isContent(node),
    );
    if (content) {
      disposers.push(scopes.register(content.parking, registry));
    }
    // The bridge's element injector: React hooks see this component's providers too.
    const node = createElement(
      InjectorContext,
      { value: injector },
      createElement(BridgeNode, { component, props, content }),
    );
    const parent = scopes.closest(host) ?? renderer;
    disposers.push(parent.add({ key, node: createPortal(node, host) }));
  });
  inject(DestroyRef).onDestroy(() => disposers.forEach((dispose) => dispose()));
}

/** Moves the host's content nodes into a fragment until React renders them; `undefined` if none. */
function parkContent(
  host: HTMLElement,
  registry: PortalRegistry<PortalEntry>,
  isContent: (node: Node) => boolean,
): ParkedContent | undefined {
  const nodes = [...host.childNodes];
  if (!nodes.some(isContent)) {
    return undefined;
  }
  const parking = host.ownerDocument.createDocumentFragment();
  parking.append(...nodes);
  return { parking, registry };
}

/** Whitespace-only text is not content. */
function isContent(node: Node): boolean {
  return node.nodeType !== Node.TEXT_NODE || (node as Text).data.trim() !== '';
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
