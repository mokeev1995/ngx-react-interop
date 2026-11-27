import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '../../../showcase/src/bridges/mui/button';

/** The page body shared by every route of the SSR test app, so all checks look the same. */
@Component({
  selector: 'app-ssr-demo',
  imports: [MuiButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>SSR demo</h1>
    <mui-button variant="contained" (clicked)="count.set(count() + 1)">
      Clicked {{ count() }}
    </mui-button>
  `,
})
export class SsrDemo {
  protected readonly count = signal(0);
}
