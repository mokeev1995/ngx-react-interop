// snippet-from-file="../../../../showcase/src/bridges/mui/chip.ts" "mui-chip.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiChip } from '@showcase/bridges/mui/chip';

/** An output passed conditionally: MUI shows the delete icon only when `onDelete` is set. */
@Component({
  selector: 'demo-chip',
  imports: [MuiChip],
  template: `
    <mui-chip
      label="Angular"
      color="primary"
      [deletable]="deletable()"
      (deleted)="deletes.update((n) => n + 1)"
    />
    <label
      ><input
        type="checkbox"
        #deletableBox
        [checked]="deletable()"
        (change)="deletable.set(deletableBox.checked)"
      />
      deletable</label
    >
    <p role="status">{{ deletes() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipDemo {
  protected readonly deletable = signal(true);
  protected readonly deletes = signal(0);
}
