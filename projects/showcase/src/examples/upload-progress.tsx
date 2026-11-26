import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useObservable } from 'ngx-react-interop/react';
import type { Observable } from 'rxjs';

/** MUI progress bar fed by an Observable. */
export function UploadProgress({ progress$ }: { progress$: Observable<number> }) {
  const progress = useObservable(progress$, { initialValue: 0 });
  return (
    <Box sx={{ maxWidth: 360 }}>
      <LinearProgress variant="determinate" value={progress} aria-label="Upload" />
      <Typography variant="body2">{progress}% uploaded</Typography>
    </Box>
  );
}
