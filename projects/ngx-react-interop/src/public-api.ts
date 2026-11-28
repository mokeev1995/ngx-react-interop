/*
 * Public API Surface of ngx-react-interop
 */
export {
  provideReactInterop,
  withReactProviders,
  withStrictMode,
  type ReactInteropFeature,
  type ReactInteropFeatureKind,
} from './lib/root/provide-react-interop';
export {
  reactProvider,
  type ReactProviderDefinition,
  type ReactProviderProps,
  type ReactProviderPropsInput,
} from './lib/root/react-provider';
export {
  injectReactComponent,
  type InjectReactComponentOptions,
  type ReactBridgeRef,
  type ReactCallbackProp,
  type ReactOutputMapping,
} from './lib/bridge/inject-react-component';
export { contributeReactProps } from './lib/bridge/contribute-react-props';
export { injectReactProps } from './lib/bridge/inject-react-props';
export { ReactComponentHost } from './lib/bridge/react-component-host';
export { ReactSlot } from './lib/bridge/react-slot';
export { ReactScope } from './lib/scope/react-scope';
export { provideReactScope } from './lib/scope/provide-react-scope';

// Internal: consumed by `ngx-react-interop/server` (ADR 0013). Not part of the supported API.
import type { EnvironmentInjector } from '@angular/core';
import type { ReactNode } from 'react';
import { createRootTree } from './lib/root/create-root-tree';

/**
 * @internal `createRootTree` with the registry typed loosely: the root typings must not import
 * `ngx-react-interop/react` (they would not resolve under `moduleResolution: node10`).
 */
export const ɵcreateRootTree = createRootTree as unknown as (
  injector: EnvironmentInjector,
  registry: object,
) => ReactNode;
export {
  REACT_SERVER_RENDERING as ɵREACT_SERVER_RENDERING,
  SERVER_RENDERED_KEY as ɵSERVER_RENDERED_KEY,
  SSR_HOST_ATTRIBUTE as ɵSSR_HOST_ATTRIBUTE,
  type ReactServerRendering as ɵReactServerRendering,
} from './lib/root/tokens';
export { REACT_ROOT_HOST as ɵREACT_ROOT_HOST } from './lib/root/root-host';
