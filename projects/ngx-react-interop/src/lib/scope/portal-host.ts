import { inject } from '@angular/core';
import {
  ɵReactScopes as ReactScopes,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { REACT_ROOT_HOST } from '../root/root-host';
import { ReactEnvironmentScope } from './react-environment-scope';

/** Something bridges and scopes render into: the root, a scope registry or a route scope. */
export interface PortalHost {
  add(entry: PortalEntry): () => void;
}

/**
 * Finds where a bridge or scope renders (ADR 0009): the closest scope element by DOM position,
 * else the environment (route) scope from DI, else the shared root. Call in an injection context;
 * the returned function is called once the element is in place (after the first render).
 *
 * @internal
 */
export function injectParentScope(): (element: Node) => PortalHost {
  const scopes = inject(ReactScopes);
  const environment = inject(ReactEnvironmentScope, { optional: true });
  const root = inject(REACT_ROOT_HOST);
  return (element) => scopes.closest(element) ?? environment ?? root;
}
