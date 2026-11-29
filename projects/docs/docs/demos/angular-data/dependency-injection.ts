// snippet-from-file="../../../../showcase/src/examples/notifier.ts" "notifier.ts"
// snippet-from-file="../../../../showcase/src/examples/notification-snackbar.tsx" "notification-snackbar.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NotifierDemo } from '@showcase/examples/notifier';

/** `useInject` resolves services from the bridge element injector. */
@Component({
  selector: 'demo-dependency-injection',
  imports: [NotifierDemo],
  template: ` <app-notifier-demo message="Saved" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DependencyInjectionDemo {}
