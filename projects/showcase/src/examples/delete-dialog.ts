import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { t } from '../i18n/t';
import { MuiButton } from '../bridges/mui/button';
import {
  MuiDialog,
  MuiDialogActions,
  MuiDialogContent,
  MuiDialogTitle,
} from '../bridges/mui/dialog';

/** A MUI Dialog (rendered in a portal in <body>) composed of nested bridges and Angular content. */
@Component({
  selector: 'app-delete-dialog',
  imports: [MuiButton, MuiDialog, MuiDialogTitle, MuiDialogContent, MuiDialogActions],
  template: `
    <mui-button variant="outlined" color="error" (clicked)="open.set(true)">{{
      t('deleteDialog.open')
    }}</mui-button>
    <mui-dialog [open]="open()" (closed)="open.set(false)">
      <mui-dialog-title>{{ t('deleteDialog.title', { item: item() }) }}</mui-dialog-title>
      <mui-dialog-content>{{ t('deleteDialog.body') }}</mui-dialog-content>
      <mui-dialog-actions>
        <mui-button (clicked)="open.set(false)">{{ t('deleteDialog.cancel') }}</mui-button>
        <mui-button color="error" variant="contained" (clicked)="open.set(false)">{{
          t('deleteDialog.confirm')
        }}</mui-button>
      </mui-dialog-actions>
    </mui-dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteDialog {
  protected readonly t = t;
  readonly item = input('Quarterly report');
  readonly open = model(false);
}
