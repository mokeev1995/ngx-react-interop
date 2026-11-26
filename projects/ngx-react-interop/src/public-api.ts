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
export { ReactComponentHost } from './lib/bridge/react-component-host';
export { ReactSlot } from './lib/bridge/react-slot';
export { ReactScope } from './lib/scope/react-scope';
export { provideReactScope } from './lib/scope/provide-react-scope';
