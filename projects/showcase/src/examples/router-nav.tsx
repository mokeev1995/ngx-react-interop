import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import {
  AngularLink,
  useAngularLocation,
  useQueryParams,
  useRouteParams,
} from 'ngx-react-interop/router';
import { useT } from '../i18n/use-t';

const tabs = [
  { label: 'router.home', to: '/' },
  { label: 'router.product', to: '/product/42?color=red' },
  { label: 'router.editor', to: '/editor' },
] as const;

/** MUI Tabs whose tabs are links into the Angular router; the selected tab follows the URL. */
export function NavTabs() {
  const t = useT();
  const { pathname } = useAngularLocation();
  const selected = tabs.find((tab) => tab.to.split('?')[0] === pathname);
  return (
    <Tabs value={selected?.to ?? false} aria-label={t('router.pages')}>
      {tabs.map((tab) => (
        <Tab key={tab.to} label={t(tab.label)} value={tab.to} component={AngularLink} to={tab.to} />
      ))}
    </Tabs>
  );
}

/** Reads the route and query parameters of the Angular route that hosts it. */
export function ProductCard() {
  const t = useT();
  const { id } = useRouteParams();
  const { color } = useQueryParams();
  return (
    <Card variant="outlined" sx={{ maxWidth: 360 }}>
      <CardContent>
        <Typography component="output">
          {t('router.productCard', { id: String(id), color: String(color ?? t('router.none')) })}
        </Typography>
      </CardContent>
    </Card>
  );
}
