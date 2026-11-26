import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { MuiSlider } from '../bridges/mui/slider';

/** Angular state bound two-way to a MUI Slider. */
@Component({
  selector: 'app-volume',
  imports: [MuiSlider],
  template: `
    <mui-slider [(value)]="value" [min]="min()" [max]="max()" [step]="step()" aria-label="Volume" />
    <p>
      Angular signal: <output>{{ value() }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Volume {
  readonly value = model(30);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
}
