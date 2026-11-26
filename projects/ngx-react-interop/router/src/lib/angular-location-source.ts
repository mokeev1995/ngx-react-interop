import { Location } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** The current location, in the shape React routers expect. */
export interface AngularLocation {
  readonly pathname: string;
  /** Empty, or starts with `?`. */
  readonly search: string;
  /** Empty, or starts with `#`. */
  readonly hash: string;
  /** The history state of the current entry. */
  readonly state: unknown;
}

/** Options of {@link AngularLocationSource.navigate}. */
export interface AngularNavigateOptions {
  /** Replace the current history entry instead of adding one. */
  readonly replace?: boolean;
  /** History state stored with the entry. */
  readonly state?: Record<string, unknown>;
}

/**
 * The Angular Router seen as a location store (ADR 0006): Angular owns browser history, and React
 * routers read the location from here and navigate through it, so guards and resolvers run for
 * navigation started from React. The location updates on `NavigationEnd`, so a navigation that a
 * guard cancels never reaches React.
 */
@Injectable({ providedIn: 'root' })
export class AngularLocationSource {
  private readonly router = inject(Router);
  private readonly platformLocation = inject(Location);

  /** The location of the last finished navigation. */
  readonly location = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.read()),
    ),
    { initialValue: this.read() },
  );

  /** Navigates through the Angular router; resolves `false` if a guard cancelled it. */
  navigate(url: string, options: AngularNavigateOptions = {}): Promise<boolean> {
    return this.router.navigateByUrl(url, {
      state: options.state,
      replaceUrl: options.replace ?? false,
    });
  }

  /** Moves in the browser history by `delta` entries (`-1` is back). */
  go(delta: number): void {
    this.platformLocation.historyGo(delta);
  }

  /** The `href` for an app URL, including the base href. */
  createHref(url: string): string {
    return this.platformLocation.prepareExternalUrl(url);
  }

  private read(): AngularLocation {
    const { pathname, search, hash } = new URL(this.router.url, 'http://angular.invalid');
    return { pathname, search, hash, state: this.platformLocation.getState() };
  }
}
