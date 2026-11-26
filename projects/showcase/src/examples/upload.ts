import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { interval, map } from 'rxjs';
import { UploadProgress } from './upload-progress';

/** An RxJS stream (a simulated upload) rendered by React. */
@Component({
  selector: 'app-upload',
  imports: [ReactComponentHost],
  template: `<react-component [component]="UploadProgress" [props]="{ progress$: progress$() }" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Upload {
  /** Milliseconds between progress updates. */
  readonly period = input(200);
  protected readonly progress$ = computed(() =>
    interval(this.period()).pipe(map((tick) => Math.min(100, (tick + 1) * 10))),
  );
  protected readonly UploadProgress = UploadProgress;
}
