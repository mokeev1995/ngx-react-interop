import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { WritableSignal } from '@angular/core';
import { useWritableSignal } from 'ngx-react-interop/react';
import { useT } from '../i18n/use-t';

/** Reads and writes an Angular signal like React state. */
export function CounterCard({ count }: { count: WritableSignal<number> }) {
  const t = useT();
  const [value, setValue] = useWritableSignal(count);
  return (
    <Card variant="outlined" sx={{ maxWidth: 280 }}>
      <CardContent>
        <Typography variant="h3" aria-label="React count">
          {value}
        </Typography>
      </CardContent>
      <CardActions>
        <Button onClick={() => setValue((current) => current + 1)}>{t('counter.reactPlus')}</Button>
      </CardActions>
    </Card>
  );
}
