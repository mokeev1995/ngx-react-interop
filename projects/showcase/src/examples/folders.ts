import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';
import { MuiList, MuiListItem } from '../bridges/mui/list';
import { MuiRadio, MuiRadioGroup } from '../bridges/mui/radio';
import { t } from '../i18n/t';

/** Nested bridges: list items read `dense` from MUI List's context, radios their group's value. */
@Component({
  selector: 'app-folders',
  imports: [MuiList, MuiListItem, MuiRadioGroup, MuiRadio],
  template: `
    <mui-list [dense]="dense()" aria-label="Folders">
      @for (folder of folders; track folder) {
        <mui-list-item
          [primary]="folderLabels[folder]?.()"
          [selected]="folder === selected()"
          (clicked)="selected.set(folder)"
        />
      }
    </mui-list>
    <mui-radio-group [(value)]="sort" [row]="true" aria-label="Sort by">
      <mui-radio value="date" [label]="t('folders.date')" />
      <mui-radio value="sender" [label]="t('folders.sender')" />
    </mui-radio-group>
    <p>
      {{ t('folders.state.label') }}
      <output>{{ t('folders.state', { selected: selected(), sort: sort() }) }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Folders {
  protected readonly t = t;
  readonly dense = input(false);
  readonly sort = model('date');
  protected readonly folders = ['Inbox', 'Drafts', 'Archive'];
  /** Folder names are state (English ids); the labels are translated. */
  protected readonly folderLabels: Record<string, () => string> = {
    Inbox: () => t('folders.inbox'),
    Drafts: () => t('folders.drafts'),
    Archive: () => t('folders.archive'),
  };
  protected readonly selected = signal('Inbox');
}
