import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { injectReactComponent } from 'ngx-react-interop';

/**
 * MUI `Dialog`. MUI renders it in a portal at the end of `<body>`; the Angular content moves along,
 * and bridges nested in it still see the theme.
 */
@Component({
  selector: 'mui-dialog',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiDialog {
  readonly open = input(false);
  /** Emits why MUI closed the dialog: `'backdropClick'` or `'escapeKeyDown'`. */
  readonly closed = output<'backdropClick' | 'escapeKeyDown'>();
  readonly react = injectReactComponent(Dialog, {
    outputs: { closed: { prop: 'onClose', map: (_event, reason) => reason } },
  });
}

/** MUI `DialogTitle`. */
@Component({
  selector: 'mui-dialog-title',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiDialogTitle {
  readonly react = injectReactComponent(DialogTitle);
}

/** MUI `DialogContent`. */
@Component({
  selector: 'mui-dialog-content',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiDialogContent {
  readonly react = injectReactComponent(DialogContent);
}

/** MUI `DialogActions`. */
@Component({
  selector: 'mui-dialog-actions',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiDialogActions {
  readonly react = injectReactComponent(DialogActions);
}
