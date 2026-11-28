import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ReactSlot } from 'ngx-react-interop';
import { MuiButton } from '../../../showcase/src/bridges/mui/button';

/** The page body shared by every route of the SSR test app, so all checks look the same. */
@Component({
  selector: 'app-ssr-demo',
  imports: [MuiButton, ReactSlot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>SSR demo</h1>
    <mui-button variant="contained" (clicked)="count.set(count() + 1)">
      <ng-template reactSlot="startIcon"><span class="slot-icon">★</span></ng-template>
      Clicked {{ count() }}
    </mui-button>
  `,
})
export class SsrDemo {
  protected readonly count = signal(0);
}
