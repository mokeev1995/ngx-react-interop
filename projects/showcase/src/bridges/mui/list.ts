import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { injectReactComponent } from 'ngx-react-interop';
import { createElement } from 'react';

/** MUI `List`: its `dense` setting reaches nested list items through React context. */
@Component({
  selector: 'mui-list',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiList {
  readonly dense = input<boolean>();
  readonly react = injectReactComponent(List);
}

/** MUI `ListItemButton` with its text. Reads `dense` from the parent `List`. */
@Component({
  selector: 'mui-list-item',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiListItem {
  readonly primary = input<string>();
  readonly secondary = input<string>();
  readonly selected = input<boolean>();
  readonly clicked = output<MouseEvent>();

  readonly react = injectReactComponent(ListItemButton, {
    exclude: ['primary', 'secondary'],
    outputs: { clicked: 'onClick' },
    props: () => ({
      children: createElement(ListItemText, {
        primary: this.primary(),
        secondary: this.secondary(),
      }),
    }),
  });
}
