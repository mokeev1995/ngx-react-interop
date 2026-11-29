// snippet-from-file="../../../../showcase/src/examples/loudness.ts" "loudness.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Loudness } from '@showcase/examples/loudness';

/** With `reactSlotParams` the template is a render prop: here MUI Slider `valueLabelFormat`. */
@Component({
  selector: 'demo-render-prop',
  imports: [Loudness],
  template: ` <app-loudness [value]="60" unit="dB" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RenderPropDemo {}
