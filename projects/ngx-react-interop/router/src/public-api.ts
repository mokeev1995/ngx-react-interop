/*
 * Public API Surface of ngx-react-interop/router
 */
export {
  AngularLocationSource,
  type AngularLocation,
  type AngularNavigateOptions,
} from './lib/angular-location-source';
export {
  useAngularLocation,
  useAngularNavigate,
  useQueryParams,
  useRouteData,
  useRouteParams,
} from './lib/hooks';
export { AngularLink, type AngularLinkProps } from './lib/angular-link';
