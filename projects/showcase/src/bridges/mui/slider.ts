import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import Slider from '@mui/material/Slider';
import { injectReactComponent } from 'ngx-react-interop';

/** MUI `Slider` with two-way binding: `[(value)]`. `onChange(event, value)` sets the model. */
@Component({
  selector: 'mui-slider',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiSlider {
  readonly value = model(0);
  readonly min = input<number>();
  readonly max = input<number>();
  readonly step = input<number>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  readonly react = injectReactComponent(Slider, {
    outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
  });
}
