import { InjectionToken, inject, makeStateKey } from '@angular/core';
import type { ReactProviderDefinition } from './react-provider';

/** @internal Each `withReactProviders()` call contributes one group (multi provider). */
export const REACT_ROOT_PROVIDER_GROUPS = new InjectionToken<readonly ReactProviderDefinition[]>(
  'REACT_ROOT_PROVIDER_GROUPS',
);

/** @internal Root React providers in declaration order. Empty when none are configured. */
export const REACT_ROOT_PROVIDERS = new InjectionToken<readonly ReactProviderDefinition[]>(
  'REACT_ROOT_PROVIDERS',
  {
    providedIn: 'root',
    factory: () =>
      (
        inject(REACT_ROOT_PROVIDER_GROUPS, { optional: true }) as unknown as
          (readonly ReactProviderDefinition[])[] | null
      )?.flat() ?? [],
  },
);

/** @internal Whether the shared React tree renders inside `<StrictMode>`. */
export const REACT_STRICT_MODE = new InjectionToken<boolean>('REACT_STRICT_MODE', {
  providedIn: 'root',
  factory: () => false,
});

/**
 * @internal Server render queue, provided only by `ngx-react-interop/server` (ADR 0013). Without
 * a value, server rendering of React is off and bridges render nothing on the server.
 */
export interface ReactServerRendering {
  /** Queues a mount to run in the server render pass. */
  queueMount(mount: () => void): void;
  /** Records content parked from `host`, so it can be returned if React fails to render it. */
  parked(host: Element, parking: DocumentFragment): void;
  /** Runs the mounts queued so far. */
  flushMounts(): void;
}

/** @internal See {@link ReactServerRendering}. */
export const REACT_SERVER_RENDERING = new InjectionToken<ReactServerRendering>(
  'REACT_SERVER_RENDERING',
);

/** @internal `TransferState` key the server sets when it rendered React markup. */
export const SERVER_RENDERED_KEY = makeStateKey<boolean>('ngx-react-interop:ssr');

/** @internal Attribute marking a bridge host that holds server-rendered React markup. */
export const SSR_HOST_ATTRIBUTE = 'data-nri-ssr';
