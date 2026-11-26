import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';
import { MuiList, MuiListItem } from '../bridges/mui/list';
import { MuiRadio, MuiRadioGroup } from '../bridges/mui/radio';

/** Nested bridges: list items read `dense` from MUI List's context, radios their group's value. */
@Component({
  selector: 'app-folders',
  imports: [MuiList, MuiListItem, MuiRadioGroup, MuiRadio],
  template: `
    <mui-list [dense]="dense()" aria-label="Folders">
      @for (folder of folders; track folder) {
        <mui-list-item
          [primary]="folder"
          [selected]="folder === selected()"
          (clicked)="selected.set(folder)"
        />
      }
    </mui-list>
    <mui-radio-group [(value)]="sort" [row]="true" aria-label="Sort by">
      <mui-radio value="date" label="Date" />
      <mui-radio value="sender" label="Sender" />
    </mui-radio-group>
    <p>
      Angular state: <output>{{ selected() }}, sorted by {{ sort() }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Folders {
  readonly dense = input(false);
  readonly sort = model('date');
  protected readonly folders = ['Inbox', 'Drafts', 'Archive'];
  protected readonly selected = signal('Inbox');
}
