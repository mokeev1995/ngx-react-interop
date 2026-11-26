import { useInject } from 'ngx-react-interop/react';
import { useAngularLocation, AngularLocationSource } from 'ngx-react-interop/router';
import { useMemo, type ReactNode } from 'react';
import { createPath, Router, type Navigator } from 'react-router';

/** Props of {@link AngularRouter}. */
export interface AngularRouterProps {
  /**
   * The URL prefix of the React sub-app, e.g. `/catalog` when it is mounted on the Angular route
   * `catalog/**`. React routes and links then use paths relative to it.
   */
  basename?: string;
  children?: ReactNode;
}

/**
 * React Router's `<Router>` driven by the Angular Router (ADR 0006): the location comes from
 * Angular and every navigation (`<Link>`, `useNavigate`, `<Navigate>`) goes through
 * `Router.navigateByUrl`, so Angular guards and resolvers run, and back/forward stay consistent.
 * Only declarative mode is supported (`<Routes>`, `<Route>`); data routers own history and cannot
 * be combined with Angular's.
 */
export function AngularRouter({ basename, children }: AngularRouterProps) {
  const source = useInject(AngularLocationSource);
  const { pathname, search, hash, state } = useAngularLocation();

  const navigator = useMemo<Navigator>(
    () => ({
      createHref: (to) => source.createHref(typeof to === 'string' ? to : createPath(to)),
      go: (delta) => source.go(delta),
      push: (to, state) =>
        void source.navigate(typeof to === 'string' ? to : createPath(to), { state }),
      replace: (to, state) =>
        void source.navigate(typeof to === 'string' ? to : createPath(to), {
          state,
          replace: true,
        }),
    }),
    [source],
  );

  const location = useMemo(
    () => ({ pathname, search, hash, state, key: `${pathname}${search}${hash}` }),
    [pathname, search, hash, state],
  );

  return (
    <Router basename={basename} location={location} navigator={navigator}>
      {children}
    </Router>
  );
}
