import {
  ChangeDetectionStrategy,
  Component,
  ErrorHandler,
  Injectable,
  inject,
  signal,
} from '@angular/core';

/** An `ErrorHandler` that keeps messages in a signal, to show where React errors end up. */
@Injectable({ providedIn: 'root' })
export class ErrorLog implements ErrorHandler {
  readonly messages = signal<readonly string[]>([]);

  handleError(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.messages.update((all) => [...all, message]);
  }
}

/** Lists the errors received by {@link ErrorLog}. */
@Component({
  selector: 'app-error-log',
  template: `
    <h4>Angular ErrorHandler</h4>
    <ul aria-label="Reported errors">
      @for (message of log.messages(); track $index) {
        <li>{{ message }}</li>
      } @empty {
        <li>No errors</li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorLogView {
  protected readonly log = inject(ErrorLog);
}
