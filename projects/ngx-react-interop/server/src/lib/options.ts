import { InjectionToken } from '@angular/core';

/** Default {@link ReactInteropServerOptions.timeout}, in milliseconds. */
export const DEFAULT_TIMEOUT = 5000;

/** @internal Resolved options of `provideReactInteropServer`. */
export const REACT_SERVER_OPTIONS = new InjectionToken<{ readonly timeout: number }>(
  'REACT_SERVER_OPTIONS',
);
