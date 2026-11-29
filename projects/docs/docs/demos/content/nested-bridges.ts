// snippet-from-file="../../../../showcase/src/examples/folders.ts" "folders.ts"
// snippet-from-file="../../../../showcase/src/bridges/mui/list.ts" "mui-list.ts"
// snippet-from-file="../../../../showcase/src/bridges/mui/radio.ts" "mui-radio.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Folders } from '@showcase/examples/folders';

/** Bridges inside a bridge see its React context: `List` → `ListItemButton`, `RadioGroup` → `Radio`. */
@Component({
  selector: 'demo-nested-bridges',
  imports: [Folders],
  template: `
    <app-folders [dense]="dense()" />
    <label
      ><input
        type="checkbox"
        #denseBox
        [checked]="dense()"
        (change)="dense.set(denseBox.checked)"
      />
      dense</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestedBridgesDemo {
  protected readonly dense = signal(true);
}
