// snippet-from-file="../../../../showcase/src/examples/counter.ts" "counter.ts"
// snippet-from-file="../../../../showcase/src/examples/counter-card.tsx" "counter-card.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Counter } from '@showcase/examples/counter';

/** `useWritableSignal`: one Angular signal, read and written from Angular and from React. */
@Component({
  selector: 'demo-signals',
  imports: [Counter],
  template: ` <app-counter [count]="0" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalsDemo {}
