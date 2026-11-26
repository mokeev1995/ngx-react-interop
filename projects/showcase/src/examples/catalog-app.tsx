import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { AngularRouter } from 'ngx-react-interop/react-router';
import { Link, Route, Routes, useLocation } from 'react-router';
import { useT } from '../i18n/use-t';

function Menu() {
  const t = useT();
  const { pathname } = useLocation();
  const items = [
    { label: t('catalog.all'), to: '/' },
    { label: t('catalog.phones'), to: '/phones' },
    { label: t('catalog.laptops'), to: '/laptops' },
  ];
  return (
    <List aria-label={t('catalog.menu')} sx={{ minWidth: 160 }}>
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
  const t = useT();
  return (
    <AngularRouter basename="/catalog">
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Menu />
        <Routes>
          <Route index element={<Typography>{t('catalog.allProducts')}</Typography>} />
          <Route path="phones" element={<Typography>{t('catalog.phonesPage')}</Typography>} />
          <Route path="laptops" element={<Typography>{t('catalog.laptopsPage')}</Typography>} />
          <Route path="*" element={<Typography>{t('catalog.notFound')}</Typography>} />
        </Routes>
      </Box>
    </AngularRouter>
  );
}
