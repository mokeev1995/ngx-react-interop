import { computed, runInInjectionContext, type Injector, type Signal } from '@angular/core';
import type { ComponentProps, ComponentType } from 'react';
import type { ResolvedProvider } from '../internal/compose-providers';

/** Props of a React provider component, without `children` (the library supplies them). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ReactProviderProps<C extends ComponentType<any>> = Omit<ComponentProps<C>, 'children'>;

/** Static props, or a factory evaluated in an injection context and re-evaluated when signals it reads change. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ReactProviderPropsInput<C extends ComponentType<any>> =
  ReactProviderProps<C> | (() => ReactProviderProps<C>);

/**
 * A React provider (context provider or any wrapper component) declared for the React tree.
 * Create it with {@link reactProvider}.
 */
export interface ReactProviderDefinition {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly component: ComponentType<any>;
  /** Produces the props; static props are wrapped into a factory. */
  readonly props: () => object;
}

/**
 * Declares a React provider component to wrap the shared React tree (or a scope), like you would
 * nest providers at the top of a React app.
 *
 * Props can be static, or a factory that runs in an Angular injection context (so it may call
 * `inject()`) and is re-evaluated whenever signals it reads change.
 *
 * @example
 * ```ts
 * provideReactInterop(
 *   withReactProviders(
 *     reactProvider(QueryClientProvider, { client: queryClient }),
 *     reactProvider(ThemeProvider, () => ({ theme: inject(AppTheme).muiTheme() })),
 *     reactProvider(CssBaseline),
 *   ),
 * );
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function reactProvider<C extends ComponentType<any>>(
  component: C,
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  ...props: {} extends ReactProviderProps<C>
    ? [props?: ReactProviderPropsInput<C>]
    : [props: ReactProviderPropsInput<C>]
): ReactProviderDefinition {
  const input: ReactProviderPropsInput<C> = props[0] ?? ({} as ReactProviderProps<C>);
  return { component, props: typeof input === 'function' ? input : () => input };
}

/** A provider whose props are a signal, ready to be rendered. */
export interface ReactiveProvider extends Omit<ResolvedProvider, 'props'> {
  readonly props: Signal<object>;
}

/** Turns provider definitions into reactive providers bound to `injector`. */
export function resolveReactProviders(
  definitions: readonly ReactProviderDefinition[],
  injector: Injector,
): ReactiveProvider[] {
  return definitions.map(({ component, props }) => ({
    component,
    props: computed(() => runInInjectionContext(injector, props)),
  }));
}
