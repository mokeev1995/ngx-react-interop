// snippet-from-file="../../../../showcase/src/examples/status-chip.ts" "status-chip.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { StatusChip } from '@showcase/examples/status-chip';

/** Any React component, without a bridge class: `<react-component [component] [props]>`. */
@Component({
  selector: 'demo-ad-hoc-chip',
  imports: [StatusChip],
  template: ` <app-status-chip label="No bridge needed" color="success" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdHocChipDemo {}
