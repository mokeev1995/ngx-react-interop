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

const tabs = [
  { label: 'Home', to: '/' },
  { label: 'Product 42', to: '/product/42?color=red' },
  { label: 'Editor', to: '/editor' },
];

/** MUI Tabs whose tabs are links into the Angular router; the selected tab follows the URL. */
export function NavTabs() {
  const { pathname } = useAngularLocation();
  const selected = tabs.find((tab) => tab.to.split('?')[0] === pathname);
  return (
    <Tabs value={selected?.to ?? false} aria-label="Pages">
      {tabs.map((tab) => (
        <Tab key={tab.to} label={tab.label} value={tab.to} component={AngularLink} to={tab.to} />
      ))}
    </Tabs>
  );
}

/** Reads the route and query parameters of the Angular route that hosts it. */
export function ProductCard() {
  const { id } = useRouteParams();
  const { color } = useQueryParams();
  return (
    <Card variant="outlined" sx={{ maxWidth: 360 }}>
      <CardContent>
        <Typography>
          Product <output>{String(id)}</output>, color <output>{String(color ?? 'none')}</output>
        </Typography>
      </CardContent>
    </Card>
  );
}
