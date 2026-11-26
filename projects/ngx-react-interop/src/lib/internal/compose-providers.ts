import { createElement, type ComponentType, type ReactNode } from 'react';

/**
 * A React provider component with the props to render it with (children excluded).
 * Component/props pairing is type-checked where providers are declared (`reactProvider()`),
 * so the type is erased here.
 */
export interface ResolvedProvider {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly component: ComponentType<any>;
  readonly props: object;
}

/**
 * Wraps `children` into the given providers. The first provider becomes the outermost element,
 * matching how the providers are declared (and how they would be nested in a React app).
 */
export function composeProviders(
  providers: readonly ResolvedProvider[],
  children: ReactNode,
): ReactNode {
  return providers.reduceRight<ReactNode>(
    (inner, { component, props }) => createElement(component, props, inner),
    children,
  );
}
