import { InjectionToken, inject } from '@angular/core';
import type { ReactProviderDefinition } from './react-provider';

/** @internal Each `withReactProviders()` call contributes one group (multi provider). */
export const REACT_ROOT_PROVIDER_GROUPS = new InjectionToken<readonly ReactProviderDefinition[]>(
  'REACT_ROOT_PROVIDER_GROUPS',
);

/** @internal Root React providers in declaration order. Empty when none are configured. */
export const REACT_ROOT_PROVIDERS = new InjectionToken<readonly ReactProviderDefinition[]>(
  'REACT_ROOT_PROVIDERS',
  {
    providedIn: 'root',
    factory: () =>
      (
        inject(REACT_ROOT_PROVIDER_GROUPS, { optional: true }) as unknown as
          (readonly ReactProviderDefinition[])[] | null
      )?.flat() ?? [],
  },
);

/** @internal Whether the shared React tree renders inside `<StrictMode>`. */
export const REACT_STRICT_MODE = new InjectionToken<boolean>('REACT_STRICT_MODE', {
  providedIn: 'root',
  factory: () => false,
});
