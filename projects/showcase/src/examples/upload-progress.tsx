import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useObservable } from 'ngx-react-interop/react';
import type { Observable } from 'rxjs';
import { useT } from '../i18n/use-t';

/** MUI progress bar fed by an Observable. */
export function UploadProgress({ progress$ }: { progress$: Observable<number> }) {
  const t = useT();
  const progress = useObservable(progress$, { initialValue: 0 });
  return (
    <Box sx={{ maxWidth: 360 }}>
      <LinearProgress variant="determinate" value={progress} aria-label={t('busy.label')} />
      <Typography variant="body2">{t('upload.done', { progress })}</Typography>
    </Box>
  );
}
