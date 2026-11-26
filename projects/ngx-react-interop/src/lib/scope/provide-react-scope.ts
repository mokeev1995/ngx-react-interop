import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import type { ReactProviderDefinition } from '../root/react-provider';
import { REACT_SCOPE_PROVIDERS, ReactEnvironmentScope } from './react-environment-scope';

/**
 * Adds React providers for everything rendered with this environment injector: typically a
 * route's `providers`, so the bridges of a (lazy) feature get its React context. Nests inside
 * the root providers and inside the scopes of parent routes.
 *
 * @param providers - React providers, outermost first (see `reactProvider`). Factory props run in
 *   the route's injection context and react to signals.
 *
 * @example
 * ```ts
 * export const routes: Routes = [
 *   {
 *     path: 'reports',
 *     loadComponent: () => import('./reports'),
 *     providers: [
 *       provideReactScope(
 *         reactProvider(LocalizationProvider, { dateAdapter: AdapterDayjs }),
 *       ),
 *     ],
 *   },
 * ];
 * ```
 */
export function provideReactScope(...providers: ReactProviderDefinition[]): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: REACT_SCOPE_PROVIDERS, multi: true, useValue: providers },
    ReactEnvironmentScope,
  ]);
}
