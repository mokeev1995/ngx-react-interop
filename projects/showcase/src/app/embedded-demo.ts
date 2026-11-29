import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  inject,
  type Type,
} from '@angular/core';
import type { Routes } from '@angular/router';
import { catalogRoutes, CatalogShell } from '../examples/catalog-shell';
import { RouterDemo, routerDemoRoutes } from '../examples/router-demo';
import { RouteScopes, routes as routeScopeRoutes } from '../examples/route-scopes';
import { StoreShell, storeRoutes } from '../examples/tanstack-shell';

/** A routing example that needs the whole app URL space (its links start at `/`). */
export interface EmbeddedDemoDefinition {
  readonly routes: Routes;
  readonly shell: Type<unknown>;
}

/**
 * Routing examples the documentation site embeds as an iframe (`/?demo=<id>`): the examples link
 * to root-absolute URLs, so each one needs an application of its own.
 */
export const embeddedDemos: Readonly<Record<string, EmbeddedDemoDefinition>> = {
  'angular-router': { routes: routerDemoRoutes, shell: RouterDemo },
  'react-router': { routes: catalogRoutes, shell: CatalogShell },
  'tanstack-router': { routes: storeRoutes, shell: StoreShell },
  'route-scope': { routes: routeScopeRoutes, shell: RouteScopes },
};

/** The shell component the embedded application renders; provided by `main.ts`. */
export const EMBEDDED_SHELL = new InjectionToken<Type<unknown>>('EMBEDDED_SHELL');

/** Root component of an embedded demo: renders the example's shell. */
@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: '<ng-container [ngComponentOutlet]="shell" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbeddedDemo {
  protected readonly shell = inject(EMBEDDED_SHELL);
}
