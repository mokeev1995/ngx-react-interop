// snippet-from-file="../../../../showcase/src/bridges/mui/button.ts" "mui-button.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { t } from '@showcase/i18n/t';

/** Signal inputs become props; the `clicked` output becomes MUI `onClick`. */
@Component({
  selector: 'demo-button',
  imports: [MuiButton],
  template: `
    <mui-button
      [label]="t('ref.label')"
      variant="contained"
      (clicked)="clicks.update((n) => n + 1)"
    />
    <p role="status">{{ clicks() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemo {
  protected readonly t = t;
  protected readonly clicks = signal(0);
}
