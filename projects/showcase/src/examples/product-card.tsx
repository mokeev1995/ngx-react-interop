import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { AngularComponent } from 'ngx-react-interop/react';
import { useState } from 'react';
import { PriceTag } from './price-tag';
import { useT } from '../i18n/use-t';

/** A React component that renders an Angular component with inputs and outputs. */
export function ProductCard({ name, price }: { name: string; price: number }) {
  const t = useT();
  const [discount, setDiscount] = useState<string | null>(null);
  return (
    <Card variant="outlined" sx={{ maxWidth: 420 }}>
      <CardContent>
        <Typography variant="h6">{name}</Typography>
        <AngularComponent
          component={PriceTag}
          inputs={{ price: discount ? price * 0.9 : price }}
          outputs={{ discountRequested: (code: string) => setDiscount(code) }}
        />
        <Typography variant="body2" aria-label="React state">
          {discount ? t('product.applied', { code: discount }) : t('product.noDiscount')}
        </Typography>
      </CardContent>
    </Card>
  );
}
