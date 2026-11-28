import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ReactScope, ReactSlot, reactProvider } from 'ngx-react-interop';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MuiButton } from '../../../showcase/src/bridges/mui/button';
import { MuiList, MuiListItem } from '../../../showcase/src/bridges/mui/list';

/** The page body shared by every route of the SSR test app, so all checks look the same. */
@Component({
  selector: 'app-ssr-demo',
  imports: [MuiButton, MuiList, MuiListItem, ReactScope, ReactSlot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <h1>SSR demo</h1>
      <mui-button variant="contained" (clicked)="count.set(count() + 1)">
        <ng-template reactSlot="startIcon"><span class="slot-icon">★</span></ng-template>
        Clicked {{ count() }}
      </mui-button>
      <react-scope [providers]="dark">
        <mui-button variant="contained" class="dark-button">Dark</mui-button>
      </react-scope>
      <mui-list [dense]="true">
        <mui-list-item primary="Inbox" />
        <mui-list-item primary="Drafts" />
      </mui-list>
    </main>
  `,
})
export class SsrDemo {
  protected readonly count = signal(0);
  protected readonly dark = [
    reactProvider(ThemeProvider, { theme: createTheme({ palette: { mode: 'dark' } }) }),
  ];
}
