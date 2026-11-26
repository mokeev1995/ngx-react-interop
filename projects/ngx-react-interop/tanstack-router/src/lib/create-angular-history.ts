import { DOCUMENT } from '@angular/common';
import { DestroyRef, EnvironmentInjector, effect, inject, untracked } from '@angular/core';
import { createHistory, type RouterHistory } from '@tanstack/react-router';
import { AngularLocationSource, type AngularLocation } from 'ngx-react-interop/router';

type TanStackLocation = RouterHistory['location'];
const INDEX_KEY = '__TSR_index';

/**
 * A TanStack Router `history` driven by the Angular Router (ADR 0006): the location comes from
 * Angular, and `push`/`replace`/`go`/`back`/`forward` navigate through it, so Angular guards and
 * resolvers run. Subscribers are notified when Angular finishes a navigation (also for navigation
 * started in Angular or by the browser's back/forward), never for one a guard cancelled.
 *
 * Call it in an injection context. TanStack `blocker`s still block navigation started from
 * TanStack; use Angular guards (`canDeactivate`) to block everything else.
 *
 * @example
 * ```ts
 * const router = createRouter({ routeTree, history: createAngularHistory(), basepath: '/catalog' });
 * ```
 */
export function createAngularHistory(): RouterHistory {
  const source = inject(AngularLocationSource);
  const document = inject(DOCUMENT);
  let index = 0;
  let current = toTanStackLocation(source.location(), () => index);

  const history = createHistory({
    getLocation: () => current,
    getLength: () => document.defaultView?.history.length ?? 1,
    pushState: (path, state) => void source.navigate(path, { state }),
    replaceState: (path, state) => void source.navigate(path, { state, replace: true }),
    go: (delta) => source.go(delta),
    back: () => source.go(-1),
    forward: () => source.go(1),
    createHref: (path) => source.createHref(path),
    // Angular finishes navigation asynchronously; subscribers are notified from the effect below.
    notifyOnIndexChange: false,
  });

  let first = true;
  const effectRef = effect(
    () => {
      const next = source.location();
      if (first) {
        first = false;
        return;
      }
      untracked(() => {
        const previousIndex = current.state[INDEX_KEY];
        const state = next.state as Record<string, unknown> | null;
        index = typeof state?.[INDEX_KEY] === 'number' ? state[INDEX_KEY] : previousIndex + 1;
        current = toTanStackLocation(next, () => index);
        const delta = index - previousIndex;
        history.notify(
          delta === -1
            ? { type: 'BACK' }
            : delta === 1
              ? { type: 'PUSH' }
              : delta === 0
                ? { type: 'REPLACE' }
                : { type: 'GO', index: delta },
        );
      });
    },
    { injector: inject(EnvironmentInjector) },
  );
  inject(DestroyRef).onDestroy(() => effectRef.destroy());
  return history;
}

function toTanStackLocation(location: AngularLocation, index: () => number): TanStackLocation {
  const state = (location.state ?? {}) as Record<string, unknown>;
  const stateIndex = typeof state[INDEX_KEY] === 'number' ? state[INDEX_KEY] : index();
  return {
    href: `${location.pathname}${location.search}${location.hash}`,
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
    state: { ...state, [INDEX_KEY]: stateIndex, key: String(stateIndex) },
  };
}
