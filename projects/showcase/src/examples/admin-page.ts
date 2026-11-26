import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MuiButton } from '../bridges/mui/button';

/** A lazily loaded page; its route provides a React scope with its own theme. */
@Component({
  selector: 'app-admin-page',
  imports: [MuiButton],
  template: `<h3>Admin</h3>
    <mui-button variant="contained">Admin action</mui-button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AdminPage {}
