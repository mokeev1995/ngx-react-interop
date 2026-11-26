import type { Signal } from '@angular/core';
import {
  useSignal,
  ɵScopeOutlet as ScopeOutlet,
  type ɵPortalEntry as PortalEntry,
  type ɵPortalRegistry as PortalRegistry,
} from 'ngx-react-interop/react';
import { createElement, type ReactNode } from 'react';
import { composeProviders } from '../internal/compose-providers';
import type { ReactiveProvider } from './react-provider';

/**
 * Renders a scope: its providers (outermost first) around the outlet of its registry. Shared by
 * the root, `<react-scope>` and route scopes.
 *
 * @internal
 */
export function ProvidersOutlet({
  providers,
  registry,
}: {
  providers: Signal<readonly ReactiveProvider[]>;
  registry: PortalRegistry<PortalEntry>;
}) {
  const list = useSignal(providers);
  return composeProviders(
    list.map((provider) => ({ component: ReactiveProviderNode, props: { provider } })),
    createElement(ScopeOutlet, { registry }),
  );
}

/** Renders a provider whose props come from a signal, re-rendering when they change. */
function ReactiveProviderNode({
  provider,
  children,
}: {
  provider: ReactiveProvider;
  children?: ReactNode;
}) {
  const props = useSignal(provider.props);
  return createElement(provider.component, props, children);
}
