import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  Link,
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  useRouterState,
  type RouterHistory,
} from '@tanstack/react-router';
import { useState } from 'react';
import { useT } from '../i18n/use-t';

const items = ['Phone', 'Laptop', 'Tablet', 'Watch'];

const root = createRootRoute({
  component: function Root() {
    const t = useT();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    return (
      <>
        <Tabs value={pathname} aria-label={t('store.sections')}>
          <Tab label={t('store.overview')} value="/" component={Link} to="/" />
          <Tab label={t('store.products')} value="/products" component={Link} to="/products" />
        </Tabs>
        <Outlet />
      </>
    );
  },
});

const overview = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: function Welcome() {
    return <Typography>{useT()('store.welcome')}</Typography>;
  },
});

const products = createRoute({
  getParentRoute: () => root,
  path: '/products',
  validateSearch: (search: Record<string, unknown>) => ({ q: String(search['q'] ?? '') }),
  component: function Products() {
    const t = useT();
    const { q } = products.useSearch();
    const navigate = products.useNavigate();
    // Navigation is asynchronous (Angular guards may run): keep the typed text locally.
    const [text, setText] = useState(q);
    const visible = items.filter((item) => item.toLowerCase().includes(q.toLowerCase()));
    return (
      <>
        <TextField
          label={t('store.filter')}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            void navigate({ search: { q: event.target.value }, replace: true });
          }}
        />
        <ul aria-label={t('store.products')}>
          {visible.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </>
    );
  },
});

/** A typed TanStack router (type-safe `Link`, search params) on a given history. */
export function createCatalogRouter(history: RouterHistory, basepath: string) {
  return createRouter({ routeTree: root.addChildren([overview, products]), history, basepath });
}
