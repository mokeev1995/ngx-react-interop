// snippet-from-file="../../../../showcase/src/bridges/mui/busy.ts" "mui-busy.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { MuiBusy } from '@showcase/bridges/mui/busy';
import { t } from '@showcase/i18n/t';

/** A directive adds MUI `loading` with `contributeReactProps()`; the bridge is unchanged. */
@Component({
  selector: 'demo-props-from-directives',
  imports: [MuiButton, MuiBusy],
  template: `
    <mui-button [label]="t('busy.label')" variant="contained" [muiBusy]="busy()" />
    <label
      ><input type="checkbox" #busyBox [checked]="busy()" (change)="busy.set(busyBox.checked)" />
      busy</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropsFromDirectivesDemo {
  protected readonly t = t;
  protected readonly busy = signal(false);
}
