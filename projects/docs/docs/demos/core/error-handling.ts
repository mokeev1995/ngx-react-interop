// snippet-from-file="../../../../showcase/src/examples/unstable-card.tsx" "unstable-card.tsx"
// snippet-from-file="../../../../showcase/src/examples/error-log.ts" "error-log.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { ErrorLogView } from '@showcase/examples/error-log';
import { UnstableCard } from '@showcase/examples/unstable-card';
import { ReactComponentHost } from 'ngx-react-interop';
import { t } from '@showcase/i18n/t';

/** A React render error reaches Angular `ErrorHandler`; only the failing bridge is removed. */
@Component({
  selector: 'demo-error-handling',
  imports: [MuiButton, ErrorLogView, ReactComponentHost],
  template: `
    <react-component [component]="UnstableCard" [props]="{ fail: fail() }" />
    <mui-button [label]="t('errors.neighbour')" variant="contained" />
    <app-error-log />
    <label
      ><input type="checkbox" #failBox [checked]="fail()" (change)="fail.set(failBox.checked)" />
      fail</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorHandlingDemo {
  protected readonly t = t;
  protected readonly UnstableCard = UnstableCard;
  protected readonly fail = signal(false);
}
