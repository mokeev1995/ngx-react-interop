import { makeEnvironmentProviders, type EnvironmentProviders, type Provider } from '@angular/core';
import type { ReactProviderDefinition } from './react-provider';
import { REACT_ROOT_PROVIDER_GROUPS, REACT_STRICT_MODE } from './tokens';

/** Kinds of {@link ReactInteropFeature}. */
export type ReactInteropFeatureKind = 'react-providers' | 'strict-mode';

/** A configuration feature for {@link provideReactInterop}, created by a `with*()` function. */
export interface ReactInteropFeature<K extends ReactInteropFeatureKind = ReactInteropFeatureKind> {
  readonly ɵkind: K;
  readonly ɵproviders: readonly Provider[];
}

/**
 * Configures the shared React tree that renders every bridged React component.
 *
 * Optional: bridges work without it. Use it to declare React providers once, at the top level.
 *
 * @example
 * ```ts
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideReactInterop(
 *       withReactProviders(reactProvider(ThemeProvider, { theme })),
 *       withStrictMode(),
 *     ),
 *   ],
 * };
 * ```
 */
export function provideReactInterop(
  ...features: readonly ReactInteropFeature[]
): EnvironmentProviders {
  return makeEnvironmentProviders(features.flatMap((feature) => feature.ɵproviders));
}

/**
 * Wraps the shared React tree into the given providers. The first one is the outermost.
 * Several calls are concatenated in order.
 */
export function withReactProviders(
  ...providers: readonly ReactProviderDefinition[]
): ReactInteropFeature<'react-providers'> {
  return {
    ɵkind: 'react-providers',
    ɵproviders: [{ provide: REACT_ROOT_PROVIDER_GROUPS, useValue: providers, multi: true }],
  };
}

/** Renders the shared React tree inside `<StrictMode>` (recommended in development). */
export function withStrictMode(): ReactInteropFeature<'strict-mode'> {
  return { ɵkind: 'strict-mode', ɵproviders: [{ provide: REACT_STRICT_MODE, useValue: true }] };
}
