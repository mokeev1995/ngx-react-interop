import { EnvironmentInjector, signal } from '@angular/core';
import {
  ɵInjectorContext as InjectorContext,
  type ɵPortalEntry as PortalEntry,
  type ɵPortalRegistry as PortalRegistry,
} from 'ngx-react-interop/react';
import { StrictMode, createElement, type ReactNode } from 'react';
import { ProvidersOutlet } from './providers-outlet';
import { resolveReactProviders } from './react-provider';
import { REACT_ROOT_PROVIDERS, REACT_STRICT_MODE } from './tokens';

/**
 * Builds the React tree of the shared root: the root providers around the outlet of `registry`,
 * inside `StrictMode` when enabled. The browser root and the server renderer render the same tree.
 *
 * @internal
 */
export function createRootTree(
  injector: EnvironmentInjector,
  registry: PortalRegistry<PortalEntry>,
): ReactNode {
  const providers = resolveReactProviders(injector.get(REACT_ROOT_PROVIDERS), injector);
  const tree = createElement(
    InjectorContext,
    { value: injector },
    createElement(ProvidersOutlet, { providers: signal(providers), registry }),
  );
  return injector.get(REACT_STRICT_MODE) ? createElement(StrictMode, null, tree) : tree;
}
