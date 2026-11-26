import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MuiButton } from '../bridges/mui/button';
import { t } from '../i18n/t';

/** A lazily loaded page; its route provides a React scope with its own theme. */
@Component({
  selector: 'app-admin-page',
  imports: [MuiButton],
  template: `<h3>{{ t('admin.title') }}</h3>
    <mui-button variant="contained">{{ t('admin.action') }}</mui-button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AdminPage {
  protected readonly t = t;
}
