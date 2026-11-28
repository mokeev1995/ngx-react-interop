import { assertInInjectionContext, signal, type Signal } from '@angular/core';
import type { ComponentProps, ComponentRef, ComponentType } from 'react';
import { createBridgeProps } from './inject-react-props';
import { renderReactBridge } from './render-react-bridge';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFunction = (...args: any[]) => unknown;

/** Names of the props of `P` that are callbacks (`onClick`, `onChange`, …). */
export type ReactCallbackProp<P> = {
  [K in keyof P]-?: NonNullable<P[K]> extends AnyFunction ? K : never;
}[keyof P] &
  string;

/**
 * How an Angular output is passed to React: the name of a callback prop, or the prop plus a `map`
 * function that turns the callback arguments into the emitted value.
 */
export type ReactOutputMapping<P> = {
  [K in ReactCallbackProp<P>]:
    | K
    | {
        readonly prop: K;
        readonly map: (...args: Parameters<Extract<NonNullable<P[K]>, AnyFunction>>) => unknown;
      };
}[ReactCallbackProp<P>];

/** Options of {@link injectReactComponent}. */
export interface InjectReactComponentOptions<C extends AnyComponent> {
  /**
   * Output name → React callback prop. By default output `foo` becomes prop `onFoo` and emits the
   * callback's first argument. Use `{ prop, map }` to pick another argument, e.g. MUI's
   * `onChange(event, value)`.
   */
  readonly outputs?: Readonly<Record<string, ReactOutputMapping<ComponentProps<C>>>>;
  /** Input and output names (as used in templates) that are not passed to React. */
  readonly exclude?: readonly string[];
  /**
   * Extra props, re-evaluated when signals it reads change. Merged last, so it overrides mapped
   * inputs and outputs.
   */
  readonly props?: () => Partial<ComponentProps<C>>;
}

/** Handle returned by {@link injectReactComponent}. */
export interface ReactBridgeRef<C extends AnyComponent> {
  /** The props currently passed to the React component. */
  readonly props: Signal<Partial<ComponentProps<C>>>;
  /** The React component's ref (a DOM node or an imperative handle); `null` until mounted. */
  readonly ref: Signal<ComponentRef<C> | null>;
}

/**
 * Renders a React component inside the current Angular component's host element, as a portal into
 * the shared React tree (so root React contexts apply).
 *
 * Call it in a field initializer of a component. The component's signal `input()`s and `model()`s
 * become props (`undefined` values are omitted, so React defaults apply) and every `output()`
 * becomes an `on<Output>` callback prop. Props update in place, without remounting.
 *
 * @param component - the React component to render.
 * @param options - output renaming, exclusions and extra props.
 * @returns the current props and the React ref, as signals.
 *
 * @example
 * ```ts
 * @Component({ selector: 'mui-slider', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
 * export class MuiSlider {
 *   readonly value = model(0);
 *   readonly max = input<number>();
 *   protected readonly react = injectReactComponent(Slider, {
 *     outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
 *   });
 * }
 * ```
 */
export function injectReactComponent<C extends AnyComponent>(
  component: C,
  options: InjectReactComponentOptions<C> = {},
): ReactBridgeRef<C> {
  assertInInjectionContext(injectReactComponent);
  return bridgeReactComponent(signal(component), options);
}

/**
 * {@link injectReactComponent} for a component that may change over time.
 *
 * @internal used by `<react-component>`.
 */
export function bridgeReactComponent<C extends AnyComponent>(
  component: Signal<C>,
  options: InjectReactComponentOptions<C>,
): ReactBridgeRef<C> {
  const ref = signal<ComponentRef<C> | null>(null);
  const setRef = (value: ComponentRef<C> | null) => ref.set(value);
  const props = createBridgeProps<C>('injectReactComponent', options, { ref: setRef });

  renderReactBridge(component, props);
  return { props, ref: ref.asReadonly() };
}
