import Snackbar from '@mui/material/Snackbar';
import { useInject, useInjector, useSignal } from 'ngx-react-interop/react';
import { APP_TITLE, NOTIFICATION_DURATION, Notifier } from './notifier';

/** A MUI Snackbar driven by an Angular service. */
export function NotificationSnackbar() {
  const notifier = useInject(Notifier);
  const message = useSignal(notifier.message);
  const duration = useInject(NOTIFICATION_DURATION, { optional: true }) ?? 4000;
  const title = useInjector().get(APP_TITLE);

  return (
    <Snackbar
      open={message !== null}
      message={`${title}: ${message ?? ''}`}
      autoHideDuration={duration}
      // Clicks elsewhere (e.g. the Angular "Notify" button) must not close it.
      onClose={(_event, reason) => reason !== 'clickaway' && notifier.dismiss()}
    />
  );
}
