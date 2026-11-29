// snippet-from-file="../../../../showcase/src/bridges/mui/button.ts" "mui-button.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { t } from '@showcase/i18n/t';

/** `react.ref()` is the React ref (here the MUI button DOM node) for imperative APIs. */
@Component({
  selector: 'demo-ref-focus',
  imports: [MuiButton],
  template: `
    <mui-button #save [label]="t('ref.label')" variant="contained" />
    <button type="button" (click)="save.react.ref()?.focus()">{{ t('ref.focus') }}</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RefFocusDemo {
  protected readonly t = t;
}
