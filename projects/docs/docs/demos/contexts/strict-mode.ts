// snippet-from-file="../../../../showcase/src/examples/volume.ts" "volume.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { Volume } from '@showcase/examples/volume';

/** `withStrictMode()` wraps the shared tree in `<StrictMode>`: bridges work unchanged. */
@Component({
  selector: 'demo-strict-mode',
  imports: [MuiButton, Volume],
  template: `
    <mui-button label="Strict" variant="outlined" />
    <app-volume [value]="40" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StrictModeDemo {}
