import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MuiTab, MuiTabs } from '../bridges/mui/tabs';
import { t } from '../i18n/t';

/** Mail folders as MUI tabs; the archive tab comes and goes with `@if`. */
@Component({
  selector: 'app-mail-tabs',
  imports: [MuiTabs, MuiTab],
  template: `
    <mui-tabs [(value)]="folder" [aria-label]="t('mailTabs.label')">
      @for (id of folders(); track id) {
        <mui-tab [value]="id" [label]="t('mailTabs.' + id)" />
      }
    </mui-tabs>
    <p>
      {{ t('mailTabs.selected') }} <output>{{ folder() }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MailTabs {
  protected readonly t = t;
  readonly showArchive = input(false);
  protected readonly folder = signal('inbox');
  protected readonly folders = computed(() =>
    this.showArchive() ? ['inbox', 'sent', 'archive'] : ['inbox', 'sent'],
  );
}
