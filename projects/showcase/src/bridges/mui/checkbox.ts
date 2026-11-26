import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { injectReactComponent } from 'ngx-react-interop';
import { createElement } from 'react';

/** MUI `Checkbox` with a label, as a Signal Forms `FormCheckboxControl` (`checked`). */
@Component({
  selector: 'mui-checkbox',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiCheckbox implements FormCheckboxControl {
  readonly checked = model(false);
  readonly label = input<string>();
  readonly disabled = input(false);
  readonly touch = output();

  readonly react = injectReactComponent(FormControlLabel, {
    exclude: ['checked', 'checkedChange', 'touch'],
    props: () => ({
      control: createElement(Checkbox, {
        checked: this.checked(),
        onChange: (_event: unknown, next: boolean) => this.checked.set(next),
        onBlur: () => this.touch.emit(),
      }),
    }),
  });
}
