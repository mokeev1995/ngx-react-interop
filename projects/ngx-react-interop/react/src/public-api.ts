/*
 * Public API Surface of ngx-react-interop/react: hooks for React code rendered by ngx-react-interop.
 */
export { useInject, useInjector, type UseInjectOptions } from './lib/use-inject';
export { useSignal, useWritableSignal } from './lib/use-signal';
export { useObservable, type UseObservableOptions } from './lib/use-observable';
export { useResource, type ReactResource } from './lib/use-resource';
export { AngularTemplate, type AngularTemplateProps } from './lib/angular-template';
export { AngularComponent, type AngularComponentProps } from './lib/angular-component';

// Plumbing shared with the core entry point (ADR 0007, 0008); not part of the public API.
export { InjectorContext as ɵInjectorContext } from './lib/injector-context';
export { PortalRegistry as ɵPortalRegistry } from './lib/portal-registry';
export { ReactScopes as ɵReactScopes } from './lib/react-scopes';
export { ScopeOutlet as ɵScopeOutlet, type PortalEntry as ɵPortalEntry } from './lib/scope-outlet';
export {
  ServerRenderContext as ɵServerRenderContext,
  type ServerRenderState as ɵServerRenderState,
} from './lib/server-render-context';
