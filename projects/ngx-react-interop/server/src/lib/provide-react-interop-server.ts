import { makeEnvironmentProviders, inject, type EnvironmentProviders } from '@angular/core';
import { BEFORE_APP_SERIALIZED } from '@angular/platform-server';
import {
  ɵREACT_ROOT_HOST as REACT_ROOT_HOST,
  ɵREACT_SERVER_RENDERING as REACT_SERVER_RENDERING,
} from 'ngx-react-interop';
import { DEFAULT_TIMEOUT, REACT_SERVER_OPTIONS } from './options';
import { ReactServerRendering } from './react-server-rendering';
import { ReactServerRoot } from './react-server-root';

/** Options of {@link provideReactInteropServer}. */
export interface ReactInteropServerOptions {
  /**
   * Maximum time, in milliseconds, React may spend rendering on the server (waiting for Suspense
   * data included). Boundaries still pending then render their fallback. Default: 5000.
   */
  readonly timeout?: number;
}

/**
 * Renders bridged React components into the server HTML (SSR and prerendering). Add it to the
 * server application config only; the browser needs no configuration.
 *
 * @example
 * ```ts
 * // app.config.server.ts
 * const serverConfig: ApplicationConfig = {
 *   providers: [provideServerRendering(withRoutes(serverRoutes)), provideReactInteropServer()],
 * };
 * ```
 */
export function provideReactInteropServer(
  options?: ReactInteropServerOptions,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: REACT_SERVER_OPTIONS, useValue: { timeout: options?.timeout ?? DEFAULT_TIMEOUT } },
    ReactServerRoot,
    ReactServerRendering,
    { provide: REACT_ROOT_HOST, useExisting: ReactServerRoot },
    { provide: REACT_SERVER_RENDERING, useExisting: ReactServerRendering },
    {
      provide: BEFORE_APP_SERIALIZED,
      multi: true,
      useFactory: () => {
        const rendering = inject(ReactServerRendering);
        return () => rendering.render();
      },
    },
  ]);
}
