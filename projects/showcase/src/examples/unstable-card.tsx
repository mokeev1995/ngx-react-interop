import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

/** A MUI card that throws while rendering when `fail` is true. */
export function UnstableCard({ fail = false }: { fail?: boolean }) {
  if (fail) {
    throw new Error('UnstableCard failed to render');
  }
  return (
    <Card variant="outlined">
      <CardContent>Rendering fine</CardContent>
    </Card>
  );
}
