import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { useT } from '../i18n/use-t';

/** A MUI card that throws while rendering when `fail` is true. */
export function UnstableCard({ fail = false }: { fail?: boolean }) {
  const t = useT();
  if (fail) {
    throw new Error(t('errors.unstable'));
  }
  return (
    <Card variant="outlined">
      <CardContent>{t('errors.fine')}</CardContent>
    </Card>
  );
}
