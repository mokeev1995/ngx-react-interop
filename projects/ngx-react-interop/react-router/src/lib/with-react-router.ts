import { reactProvider, type ReactProviderDefinition } from 'ngx-react-interop';
import { AngularRouter, type AngularRouterProps } from './angular-router';

/**
 * A root provider for `withReactProviders` (or a `<react-scope>`): one React Router context shared
 * by all bridges, driven by the Angular Router.
 *
 * @example
 * ```ts
 * provideReactInterop(withReactProviders(withReactRouter()));
 * ```
 */
export function withReactRouter(
  options: Pick<AngularRouterProps, 'basename'> = {},
): ReactProviderDefinition {
  return reactProvider(AngularRouter, options);
}
