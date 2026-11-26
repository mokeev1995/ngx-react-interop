import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Skeleton from '@mui/material/Skeleton';
import type { Resource } from '@angular/core';
import { useResource } from 'ngx-react-interop/react';
import { useT } from '../i18n/use-t';

/** Loading, error and data states of an Angular resource in MUI. */
export function UserList({ users }: { users: Resource<readonly string[] | undefined> }) {
  const t = useT();
  const state = useResource(users);
  return (
    <Card variant="outlined" sx={{ maxWidth: 360 }} aria-busy={state.isLoading}>
      {state.status === 'error' ? (
        <Alert severity="error">{state.error.message}</Alert>
      ) : state.value ? (
        <List dense aria-label="Users">
          {state.value.map((name) => (
            <ListItem key={name}>
              <ListItemText primary={name} />
            </ListItem>
          ))}
        </List>
      ) : (
        <Skeleton variant="rectangular" height={96} aria-label="Loading users" />
      )}
      <CardActions>
        <Button onClick={() => state.reload()} disabled={state.isLoading}>
          {t('users.reload')}
        </Button>
      </CardActions>
    </Card>
  );
}
