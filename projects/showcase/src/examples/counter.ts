import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { CounterCard } from './counter-card';
import { t } from '../i18n/t';

/** One Angular signal, edited from Angular and from React. The signal itself is passed as a prop. */
@Component({
  selector: 'app-counter',
  imports: [ReactComponentHost],
  template: `
    <p>
      {{ t('counter.angularSees') }} <output aria-label="Angular count">{{ count() }}</output>
      <button type="button" (click)="count.set(count() + 1)">{{ t('counter.angularPlus') }}</button>
    </p>
    <react-component [component]="CounterCard" [props]="{ count: count }" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Counter {
  protected readonly t = t;
  readonly count = model(0);
  protected readonly CounterCard = CounterCard;
}
