import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { AngularRouter } from 'ngx-react-interop/react-router';
import { Link, Route, Routes, useLocation } from 'react-router';

function Menu() {
  const { pathname } = useLocation();
  const items = [
    { label: 'All', to: '/' },
    { label: 'Phones', to: '/phones' },
    { label: 'Laptops', to: '/laptops' },
  ];
  return (
    <List aria-label="Catalog menu" sx={{ minWidth: 160 }}>
      {items.map((item) => (
        <ListItemButton key={item.to} component={Link} to={item.to} selected={pathname === item.to}>
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );
}

/**
 * A React Router sub-app mounted on the Angular route `catalog/**`. `basename` is the Angular
 * route's URL, so React paths are relative to it.
 */
export function CatalogApp() {
  return (
    <AngularRouter basename="/catalog">
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Menu />
        <Routes>
          <Route index element={<Typography>All products</Typography>} />
          <Route path="phones" element={<Typography>Phones catalog</Typography>} />
          <Route path="laptops" element={<Typography>Laptops catalog</Typography>} />
          <Route path="*" element={<Typography>Not found</Typography>} />
        </Routes>
      </Box>
    </AngularRouter>
  );
}
