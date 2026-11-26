import type { EnvironmentProviders } from '@angular/core';
import { provideReactInterop, withStrictMode, type ReactInteropFeature } from 'ngx-react-interop';

/**
 * `provideReactInterop` for tests: tells React that updates are wrapped in `act()`
 * (`IS_REACT_ACT_ENVIRONMENT`, which silences "not wrapped in act" warnings) and renders in
 * StrictMode, so effects that are not symmetric fail in tests like they do in development.
 * Pair it with {@link flushReact}.
 *
 * @example
 * ```ts
 * TestBed.configureTestingModule({
 *   providers: [provideReactInteropTesting(withReactProviders(reactProvider(ThemeProvider, { theme })))],
 * });
 * ```
 */
export function provideReactInteropTesting(
  ...features: readonly ReactInteropFeature[]
): EnvironmentProviders {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  return provideReactInterop(withStrictMode(), ...features);
}
