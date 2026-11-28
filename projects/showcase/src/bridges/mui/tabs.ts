import { ChangeDetectionStrategy, Component, contentChildren, input, model } from '@angular/core';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { injectReactComponent, injectReactProps } from 'ngx-react-interop';
import { createElement } from 'react';

/**
 * MUI `Tab`. It never renders by itself: `injectReactProps` computes its props and the parent
 * `mui-tabs` renders it, so MUI `Tabs` can clone it (selection, indicator, keyboard).
 */
@Component({
  selector: 'mui-tab',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiTab {
  readonly label = input<string>();
  readonly value = input<string>();
  readonly disabled = input<boolean>();
  readonly props = injectReactProps(Tab);
}

/** MUI `Tabs` with two-way `[(value)]`. Renders the `mui-tab` children it collects. */
@Component({
  selector: 'mui-tabs',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiTabs {
  readonly value = model<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly tabs = contentChildren(MuiTab);
  readonly react = injectReactComponent(Tabs, {
    exclude: ['tabs'],
    outputs: { valueChange: { prop: 'onChange', map: (_event, value: string) => value } },
    props: () => ({
      children: this.tabs().map((tab, key) => createElement(Tab, { key, ...tab.props() })),
    }),
  });
}
