import type { Injector, ProviderToken } from '@angular/core';
import { use, useMemo } from 'react';
import { InjectorContext } from './injector-context';

/**
 * Returns the Angular injector of the surrounding bridge: the bridge component's element injector,
 * so component, ancestor and application providers are all visible.
 *
 * @throws when called outside of a React component rendered by ngx-react-interop.
 *
 * @example
 * ```tsx
 * const injector = useInjector();
 * const router = injector.get(Router);
 * ```
 */
export function useInjector(): Injector {
  const injector = use(InjectorContext);
  if (!injector) {
    throw new Error(
      'ngx-react-interop: Angular hooks must be used inside a component rendered by ngx-react-interop (a bridge or <react-component>).',
    );
  }
  return injector;
}

/** Options of {@link useInject}. */
export interface UseInjectOptions {
  /** Return `null` instead of throwing when nothing provides the token. */
  readonly optional?: boolean;
}

/**
 * Injects an Angular service or `InjectionToken` value, like `inject()` in Angular code.
 * Resolved from the surrounding bridge's element injector, once per token.
 *
 * @example
 * ```tsx
 * function CartBadge() {
 *   const cart = useInject(CartStore);
 *   const count = useSignal(cart.count);
 *   return <Badge badgeContent={count} />;
 * }
 * ```
 */
export function useInject<T>(token: ProviderToken<T>): T;
export function useInject<T>(
  token: ProviderToken<T>,
  options: UseInjectOptions & { readonly optional: true },
): T | null;
export function useInject<T>(token: ProviderToken<T>, options?: UseInjectOptions): T | null;
export function useInject<T>(token: ProviderToken<T>, options?: UseInjectOptions): T | null {
  const injector = useInjector();
  const optional = options?.optional ?? false;
  return useMemo(
    () => (optional ? injector.get(token, null, { optional: true }) : injector.get(token)),
    [injector, token, optional],
  );
}
