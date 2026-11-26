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
import { useSignal, ɵInjectorContext as InjectorContext } from 'ngx-react-interop/react';
import { ReactRootRenderer } from '../root/react-root-renderer';

let nextKey = 0;

/**
 * Renders a React component, with props from a signal, as a portal into the current host element.
 * Must run in the injection context of a component. Mounting waits for the first render (browser only),
 * so inputs are set before props are read; the portal is removed when the host is destroyed.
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
  const injector = inject(Injector);
  const key = `nri-bridge-${nextKey++}`;
  let remove: (() => void) | undefined;

  afterNextRender(() => {
    // The bridge's element injector: React hooks see this component's providers too.
    const node = createElement(
      InjectorContext,
      { value: injector },
      createElement(BridgeNode, { component, props }),
    );
    remove = renderer.add({ key, node: createPortal(node, host) });
  });
  inject(DestroyRef).onDestroy(() => remove?.());
}

function BridgeNode({
  component,
  props,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: Signal<ComponentType<any>>;
  props: Signal<object>;
}) {
  const Component = useSignal(component);
  return createElement(Component, useSignal(props));
}
