import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  InjectionToken,
  inject,
  input,
  signal,
} from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { NotificationSnackbar } from './notification-snackbar';

/** How long notifications stay visible; optional, React falls back to a default. */
export const NOTIFICATION_DURATION = new InjectionToken<number>('NOTIFICATION_DURATION');

/** The application name shown in notifications. */
export const APP_TITLE = new InjectionToken<string>('APP_TITLE', {
  providedIn: 'root',
  factory: () => 'Showcase',
});

/** An Angular service that React reads with `useInject` + `useSignal`. */
@Injectable()
export class Notifier {
  readonly message = signal<string | null>(null);

  show(text: string): void {
    this.message.set(text);
  }

  dismiss(): void {
    this.message.set(null);
  }
}

/**
 * `Notifier` is provided by this component: React rendered inside it gets the same instance,
 * because each bridge hands its element injector to React.
 */
@Component({
  selector: 'app-notifier-demo',
  imports: [ReactComponentHost],
  providers: [Notifier, { provide: NOTIFICATION_DURATION, useValue: 10_000 }],
  template: `
    <button type="button" (click)="notifier.show(message())">Notify from Angular</button>
    <react-component [component]="NotificationSnackbar" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotifierDemo {
  readonly message = input('Saved');
  protected readonly notifier = inject(Notifier);
  protected readonly NotificationSnackbar = NotificationSnackbar;
}
