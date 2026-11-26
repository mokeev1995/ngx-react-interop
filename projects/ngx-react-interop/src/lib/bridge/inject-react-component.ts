import {
  ApplicationRef,
  ChangeDetectorRef,
  type ComponentMirror,
  Injector,
  assertInInjectionContext,
  computed,
  inject,
  isSignal,
  reflectComponentType,
  signal,
  type Signal,
  type Type,
} from '@angular/core';
import type { ComponentProps, ComponentRef, ComponentType } from 'react';
import { injectContributedProps } from './contribute-react-props';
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
  const instance = injectComponentInstance();
  const appRef = inject(ApplicationRef);
  const contributed = injectContributedProps();
  const ref = signal<ComponentRef<C> | null>(null);
  const setRef = (value: ComponentRef<C> | null) => ref.set(value);

  let mapped: (() => object) | undefined;
  const props = computed(() => {
    mapped ??= mapComponent(instance(), options as MappingOptions, () => appRef.tick());
    const merged = { ...mapped(), ...contributed(), ...options.props?.(), ref: setRef };
    // `undefined` means "not set" everywhere: it must not hide content children or React defaults.
    const defined = Object.entries(merged).filter(([, value]) => value !== undefined);
    return Object.fromEntries(defined) as Partial<ComponentProps<C>>;
  });

  renderReactBridge(component, props);
  return { props, ref: ref.asReadonly() };
}

/**
 * The instance of the component being created. Read lazily: it is not available while its own
 * field initializers run. A component's `ChangeDetectorRef` is its own view, whose context is the
 * instance; elsewhere (e.g. a directive) it is the view of a parent component, which the
 * self-lookup below rejects.
 */
function injectComponentInstance(): () => Record<string, unknown> {
  const view = inject(ChangeDetectorRef) as unknown as { readonly context?: unknown };
  const injector = inject(Injector);
  return () => {
    const context = view.context as Record<string, unknown>;
    const own = injector.get(context.constructor as Type<unknown>, null, { self: true });
    if (own !== context) {
      throw new Error('injectReactComponent: must be called in a component (field initializer).');
    }
    return context;
  };
}

interface MappingOptions {
  readonly outputs?: Readonly<
    Record<string, string | { readonly prop: string; readonly map: AnyFunction }>
  >;
  readonly exclude?: readonly string[];
}

/** Builds the reflected inputs → props mapping and stable output callbacks for a component instance. */
function mapComponent(
  instance: Record<string, unknown>,
  { outputs = {}, exclude = [] }: MappingOptions,
  flush: () => void,
): () => object {
  const name = instance.constructor.name;
  // injectComponentInstance only returns component instances, so the mirror exists.
  const mirror = reflectComponentType(
    instance.constructor as Type<unknown>,
  ) as ComponentMirror<unknown>;
  const outputNames = new Set(mirror.outputs.map((o) => o.templateName));
  for (const output of Object.keys(outputs)) {
    if (!outputNames.has(output)) {
      throw new Error(`injectReactComponent: "${output}" is not an output of ${name}.`);
    }
  }

  const excluded = new Set(exclude);
  const inputs = mirror.inputs.filter((i) => !excluded.has(i.templateName));
  const callbacks: Record<string, AnyFunction> = {};
  for (const { propName, templateName } of mirror.outputs) {
    if (excluded.has(templateName)) continue;
    const mapping =
      outputs[templateName] ?? `on${templateName[0]?.toUpperCase()}${templateName.slice(1)}`;
    const { prop, map } =
      typeof mapping === 'string' ? { prop: mapping, map: (value: unknown) => value } : mapping;
    const target = instance[propName];
    callbacks[prop] = (...args: unknown[]) => {
      emit(target, map(...args));
      // Props must reflect the new state before React finishes this event, or a controlled input
      // restores its previous value and drops keystrokes typed quickly.
      flush();
    };
  }

  return () => {
    const props: Record<string, unknown> = {};
    for (const { propName, templateName } of inputs) {
      const source = instance[propName];
      if (!isSignal(source)) {
        throw new Error(
          `injectReactComponent: input "${templateName}" of ${name} must be a signal input.`,
        );
      }
      const value = source();
      if (value !== undefined) props[templateName] = value;
    }
    return Object.assign(props, callbacks);
  };
}

/** Emits through an `output()`, or sets a `model()` (which updates it locally and emits its change). */
function emit(target: unknown, value: unknown): void {
  const writable = target as { set?: (v: unknown) => void; emit?: (v: unknown) => void };
  if (isSignal(target) && writable.set) {
    writable.set(value);
  } else {
    writable.emit?.(value);
  }
}
