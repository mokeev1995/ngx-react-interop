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

const items = ['Phone', 'Laptop', 'Tablet', 'Watch'];

const root = createRootRoute({
  component: function Root() {
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    return (
      <>
        <Tabs value={pathname} aria-label="Sections">
          <Tab label="Overview" value="/" component={Link} to="/" />
          <Tab label="Products" value="/products" component={Link} to="/products" />
        </Tabs>
        <Outlet />
      </>
    );
  },
});

const overview = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: () => <Typography>Welcome to the store</Typography>,
});

const products = createRoute({
  getParentRoute: () => root,
  path: '/products',
  validateSearch: (search: Record<string, unknown>) => ({ q: String(search['q'] ?? '') }),
  component: function Products() {
    const { q } = products.useSearch();
    const navigate = products.useNavigate();
    // Navigation is asynchronous (Angular guards may run): keep the typed text locally.
    const [text, setText] = useState(q);
    const visible = items.filter((item) => item.toLowerCase().includes(q.toLowerCase()));
    return (
      <>
        <TextField
          label="Filter"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            void navigate({ search: { q: event.target.value }, replace: true });
          }}
        />
        <ul aria-label="Products">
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
