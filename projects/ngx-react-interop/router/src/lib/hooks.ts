import { ActivatedRoute, type Data, type Params } from '@angular/router';
import { useInject, useObservable, useSignal } from 'ngx-react-interop/react';
import { useCallback } from 'react';
import {
  AngularLocationSource,
  type AngularLocation,
  type AngularNavigateOptions,
} from './angular-location-source';

/** The current Angular location; re-renders after each finished navigation. */
export function useAngularLocation(): AngularLocation {
  return useSignal(useInject(AngularLocationSource).location);
}

/**
 * Returns a stable `navigate(url, options)` function that goes through the Angular router, so
 * guards and resolvers run. It resolves `false` if the navigation was cancelled.
 */
export function useAngularNavigate(): (
  url: string,
  options?: AngularNavigateOptions,
) => Promise<boolean> {
  const source = useInject(AngularLocationSource);
  return useCallback((url, options) => source.navigate(url, options), [source]);
}

/** Path parameters of the closest `ActivatedRoute` of the bridge's element injector. */
export function useRouteParams(): Params {
  return useObservable(useInject(ActivatedRoute).params, { requireSync: true });
}

/**
 * Query parameters of the closest `ActivatedRoute`. Repeated keys become arrays, like
 * `URLSearchParams.getAll`.
 */
export function useQueryParams(): Params {
  return useObservable(useInject(ActivatedRoute).queryParams, { requireSync: true });
}

/** Static and resolved `data` of the closest `ActivatedRoute`. */
export function useRouteData(): Data {
  return useObservable(useInject(ActivatedRoute).data, { requireSync: true });
}
