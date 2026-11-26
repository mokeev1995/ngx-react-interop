import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import Slider, { type SliderProps } from '@mui/material/Slider';
import { injectReactComponent } from 'ngx-react-interop';

/**
 * MUI `Slider` with two-way binding: `[(value)]`. `onChange(event, value)` sets the model.
 * `<ng-template reactSlot="valueLabelFormat" [reactSlotParams]="['value']">` formats the label.
 */
@Component({
  selector: 'mui-slider',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiSlider {
  readonly value = model(0);
  readonly min = input<number>();
  readonly max = input<number>();
  readonly step = input<number>();
  readonly valueLabelDisplay = input<SliderProps['valueLabelDisplay']>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  readonly react = injectReactComponent(Slider, {
    outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
  });
}
