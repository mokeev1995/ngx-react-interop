import {
  AngularLink,
  useAngularLocation,
  useQueryParams,
  useRouteParams,
} from 'ngx-react-interop/router';

/** React reads the Angular route (params, query, location) and links through the Angular router. */
export function ProductInfo() {
  const params = useRouteParams();
  const query = useQueryParams();
  const location = useAngularLocation();
  return (
    <section>
      <h1 className="product-id">Product {String(params['id'])}</h1>
      <p className="location">{location.pathname + location.search}</p>
      <p className="tab">{String(query['tab'] ?? 'none')}</p>
      <AngularLink to="/products/3" className="next">
        next
      </AngularLink>
    </section>
  );
}
