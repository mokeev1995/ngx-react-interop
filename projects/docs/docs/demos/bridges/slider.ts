// snippet-from-file="../../../../showcase/src/bridges/mui/slider.ts" "mui-slider.ts"
// snippet-from-file="../../../../showcase/src/examples/volume.ts" "volume.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Volume } from '@showcase/examples/volume';

/** `model()` is a prop and `[(value)]` works: MUI `onChange(event, value)` sets the model. */
@Component({
  selector: 'demo-slider',
  imports: [Volume],
  template: `
    <app-volume [(value)]="level" />
    <p role="status">{{ level() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderDemo {
  protected readonly level = signal(30);
}
