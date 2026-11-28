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
  type Signal,
  type Type,
} from '@angular/core';
import type { ComponentProps, ComponentType } from 'react';
import { injectContributedProps } from './contribute-react-props';
import type { InjectReactComponentOptions } from './inject-react-component';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFunction = (...args: any[]) => unknown;

/**
 * Computes the props a bridge would pass to a React component, **without rendering it**: signal
 * `input()`s and `model()`s become props, `output()`s become callbacks, props contributed by
 * directives on the same host ({@link contributeReactProps}) and the `props` option are merged in
 * the same order as {@link injectReactComponent}; `undefined` values are dropped.
 *
 * Use it for children that a parent bridge renders itself: React parents that clone or count their
 * children (MUI `Tabs`, `Stepper`), `<svg>` composition, or lists and tables whose items must be
 * direct DOM children. The parent collects them with `contentChildren()` and renders
 * `createElement(Child, child.props())`. Nothing is mounted, so it is safe on the server.
 *
 * Call it in a field initializer of a component.
 *
 * @param component - the React component the props are for (used for typing).
 * @param options - output renaming, exclusions and extra props, as for {@link injectReactComponent}.
 * @returns the props, as a signal.
 *
 * @example
 * ```ts
 * @Component({ selector: 'mui-tab', template: '' })
 * export class MuiTab {
 *   readonly label = input<string>();
 *   readonly props = injectReactProps(Tab);
 * }
 *
 * @Component({ selector: 'mui-tabs', template: '' })
 * export class MuiTabs {
 *   readonly value = model(0);
 *   readonly tabs = contentChildren(MuiTab);
 *   protected readonly react = injectReactComponent(Tabs, {
 *     exclude: ['tabs'],
 *     outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
 *     props: () => ({
 *       children: this.tabs().map((tab, key) => createElement(Tab, { key, ...tab.props() })),
 *     }),
 *   });
 * }
 * ```
 */
export function injectReactProps<C extends AnyComponent>(
  component: C,
  options: InjectReactComponentOptions<C> = {},
): Signal<Partial<ComponentProps<C>>> {
  assertInInjectionContext(injectReactProps);
  return createBridgeProps<C>('injectReactProps', options);
}

/**
 * The props of the component being created, mapped as described in {@link injectReactProps},
 * with `extra` props merged last.
 *
 * @internal shared by `injectReactProps` and `injectReactComponent`.
 */
export function createBridgeProps<C extends AnyComponent>(
  caller: string,
  options: InjectReactComponentOptions<C>,
  extra: object = {},
): Signal<Partial<ComponentProps<C>>> {
  const instance = injectComponentInstance(caller);
  const appRef = inject(ApplicationRef);
  const contributed = injectContributedProps();

  let mapped: (() => object) | undefined;
  return computed(() => {
    mapped ??= mapComponent(caller, instance(), options as MappingOptions, () => appRef.tick());
    const merged = { ...mapped(), ...contributed(), ...options.props?.(), ...extra };
    // `undefined` means "not set" everywhere: it must not hide content children or React defaults.
    const defined = Object.entries(merged).filter(([, value]) => value !== undefined);
    return Object.fromEntries(defined) as Partial<ComponentProps<C>>;
  });
}

/**
 * The instance of the component being created. Read lazily: it is not available while its own
 * field initializers run. A component's `ChangeDetectorRef` is its own view, whose context is the
 * instance; elsewhere (e.g. a directive) it is the view of a parent component, which the
 * self-lookup below rejects.
 */
function injectComponentInstance(caller: string): () => Record<string, unknown> {
  const view = inject(ChangeDetectorRef) as unknown as { readonly context?: unknown };
  const injector = inject(Injector);
  return () => {
    const context = view.context as Record<string, unknown>;
    const own = injector.get(context.constructor as Type<unknown>, null, { self: true });
    if (own !== context) {
      throw new Error(`${caller}: must be called in a component (field initializer).`);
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
  caller: string,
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
      throw new Error(`${caller}: "${output}" is not an output of ${name}.`);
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
        throw new Error(`${caller}: input "${templateName}" of ${name} must be a signal input.`);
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
