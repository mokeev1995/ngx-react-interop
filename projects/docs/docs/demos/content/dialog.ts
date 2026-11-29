// snippet-from-file="../../../../showcase/src/examples/delete-dialog.ts" "delete-dialog.ts"
// snippet-from-file="../../../../showcase/src/bridges/mui/dialog.ts" "mui-dialog.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DeleteDialog } from '@showcase/examples/delete-dialog';

/** MUI renders the dialog in a portal at the end of `<body>`; Angular content goes with it. */
@Component({
  selector: 'demo-dialog',
  imports: [DeleteDialog],
  template: ` <app-delete-dialog item="Quarterly report" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogDemo {}
