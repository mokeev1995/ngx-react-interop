// snippet-from-file="../../../../showcase/src/examples/upload.ts" "upload.ts"
// snippet-from-file="../../../../showcase/src/examples/upload-progress.tsx" "upload-progress.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Upload } from '@showcase/examples/upload';

/** `useObservable` with an initial value: a MUI progress bar fed by an RxJS interval. */
@Component({
  selector: 'demo-observables',
  imports: [Upload],
  template: ` <app-upload [period]="100" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObservablesDemo {}
