import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { injectReactComponent } from 'ngx-react-interop';
import { createElement } from 'react';

/** MUI `RadioGroup` with `[(value)]`. Nested radios get name, value and onChange from its context. */
@Component({
  selector: 'mui-radio-group',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiRadioGroup {
  readonly value = model<string>();
  readonly row = input<boolean>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  readonly react = injectReactComponent(RadioGroup, {
    outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
  });
}

/** A labelled MUI `Radio`; checked state comes from the parent `RadioGroup` (React context). */
@Component({
  selector: 'mui-radio',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiRadio {
  readonly value = input.required<string>();
  readonly label = input<string>();

  readonly react = injectReactComponent(FormControlLabel, {
    props: () => ({ control: createElement(Radio), label: this.label() ?? this.value() }),
  });
}
