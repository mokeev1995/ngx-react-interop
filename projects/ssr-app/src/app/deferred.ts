import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '../../../showcase/src/bridges/mui/button';

/** A bridge inside an incrementally hydrated `@defer` block (hydrates on first interaction). */
@Component({
  selector: 'app-deferred',
  imports: [MuiButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Deferred</h1>
    @defer (hydrate on interaction) {
      <mui-button variant="contained" (clicked)="count.set(count() + 1)">
        Deferred {{ count() }}
      </mui-button>
    } @placeholder {
      <p>placeholder</p>
    }
  `,
})
export class Deferred {
  protected readonly count = signal(0);
}
