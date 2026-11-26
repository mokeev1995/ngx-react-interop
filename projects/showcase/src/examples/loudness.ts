import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ReactSlot } from 'ngx-react-interop';
import { MuiSlider } from '../bridges/mui/slider';

/** An Angular template as MUI Slider's `valueLabelFormat` render prop. */
@Component({
  selector: 'app-loudness',
  imports: [MuiSlider, ReactSlot],
  template: `
    <mui-slider [(value)]="value" [max]="120" valueLabelDisplay="on" aria-label="Loudness">
      <ng-template reactSlot="valueLabelFormat" [reactSlotParams]="['value']" let-value>
        <b>{{ value }}</b>&nbsp;{{ unit() }}
      </ng-template>
    </mui-slider>
  `,
  host: { style: 'display: block; padding-top: 40px' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Loudness {
  readonly value = model(60);
  readonly unit = input('dB');
}
