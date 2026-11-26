import {
  EnvironmentInjector,
  createComponent,
  reflectComponentType,
  type ComponentMirror,
  type ComponentRef,
  type OutputRef,
  type Type,
} from '@angular/core';
import { useLayoutEffect, useRef } from 'react';
import { useAngularView } from './use-angular-view';
import { useInject, useInjector } from './use-inject';

/** Props of {@link AngularComponent}. */
export interface AngularComponentProps<C> {
  /** The standalone Angular component to render. */
  readonly component: Type<C>;
  /** Input values by input name (as used in templates). Changed values are set in place. */
  readonly inputs?: Readonly<Record<string, unknown>>;
  /**
   * Callbacks by output name (as used in templates, e.g. `valueChange` for a `model()`).
   * The latest callbacks are used; changing them does not resubscribe.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly outputs?: Readonly<Record<string, (value: any) => void>>;
}

/**
 * Renders an Angular component inside React code (Angular inside React inside Angular).
 *
 * The component is created with the surrounding bridge's injector, so it sees the same providers
 * as the bridge. Inputs update in place; outputs call the latest callbacks; the component is
 * destroyed on unmount. Bridges in its template render at this position of the React tree.
 *
 * @example
 * ```tsx
 * function ProductCard({ product }: { product: Product }) {
 *   return (
 *     <Card>
 *       <CardContent>{product.name}</CardContent>
 *       <AngularComponent
 *         component={PriceTag}
 *         inputs={{ price: product.price }}
 *         outputs={{ discountRequested: (code: string) => applyDiscount(code) }}
 *       />
 *     </Card>
 *   );
 * }
 * ```
 */
export function AngularComponent<C>({ component, inputs, outputs }: AngularComponentProps<C>) {
  const injector = useInjector();
  const environmentInjector = useInject(EnvironmentInjector);
  const latestOutputs = useRef(outputs);
  const latestInputs = useRef(inputs);
  useLayoutEffect(() => {
    latestOutputs.current = outputs;
    latestInputs.current = inputs;
  });

  const { element, getMount } = useAngularView(() => {
    const ref = createComponent(component, { environmentInjector, elementInjector: injector });
    const applied = new Map<string, unknown>();
    setInputs(ref, applied, latestInputs.current);
    subscribeOutputs(ref, component, (name, value) => latestOutputs.current?.[name]?.(value));
    return { view: ref.hostView, nodes: [ref.location.nativeElement as Node], ref, applied };
  }, [component, injector, environmentInjector]);

  useLayoutEffect(() => {
    const mount = getMount();
    if (mount && setInputs(mount.ref, mount.applied, inputs)) {
      mount.ref.changeDetectorRef.detectChanges();
    }
  });

  return element;
}

/** Sets inputs whose value changed since last applied; returns whether any was set. */
function setInputs(
  ref: ComponentRef<unknown>,
  applied: Map<string, unknown>,
  inputs: Readonly<Record<string, unknown>> | undefined,
): boolean {
  let changed = false;
  for (const [name, value] of Object.entries(inputs ?? {})) {
    if (!applied.has(name) || !Object.is(applied.get(name), value)) {
      ref.setInput(name, value);
      applied.set(name, value);
      changed = true;
    }
  }
  return changed;
}

function subscribeOutputs<C>(
  ref: ComponentRef<C>,
  component: Type<C>,
  emit: (name: string, value: unknown) => void,
): void {
  // createComponent() already rejected non-components, so the mirror exists.
  const mirror = reflectComponentType(component) as ComponentMirror<C>;
  for (const { propName, templateName } of mirror.outputs) {
    const output = (ref.instance as Record<string, OutputRef<unknown>>)[propName];
    // Output subscriptions end when the component is destroyed.
    output?.subscribe((value) => emit(templateName, value));
  }
}
