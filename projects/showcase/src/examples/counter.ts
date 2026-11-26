import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { CounterCard } from './counter-card';

/** One Angular signal, edited from Angular and from React. The signal itself is passed as a prop. */
@Component({
  selector: 'app-counter',
  imports: [ReactComponentHost],
  template: `
    <p>
      Angular sees <output aria-label="Angular count">{{ count() }}</output>
      <button type="button" (click)="count.set(count() + 1)">Angular +1</button>
    </p>
    <react-component [component]="CounterCard" [props]="{ count: count }" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Counter {
  readonly count = model(0);
  protected readonly CounterCard = CounterCard;
}
