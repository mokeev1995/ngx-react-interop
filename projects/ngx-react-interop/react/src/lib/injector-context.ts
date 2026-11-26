import type { Injector } from '@angular/core';
import { createContext } from 'react';

/**
 * The Angular injector of the surrounding bridge, read by the hooks of this entry point.
 * The shared React root provides the environment injector; each bridge provides its host's
 * element injector. Exported as `ɵInjectorContext` for the core and test helpers.
 *
 * @internal
 */
export const InjectorContext = createContext<Injector | null>(null);
InjectorContext.displayName = 'AngularInjector';
