import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import Chip, { type ChipProps } from '@mui/material/Chip';
import { injectReactComponent } from 'ngx-react-interop';

/**
 * MUI `Chip`. MUI shows the delete icon whenever `onDelete` is set, so the `deleted` output is
 * passed only while `deletable` is true.
 */
@Component({
  selector: 'mui-chip',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiChip {
  readonly label = input<string>();
  readonly color = input<ChipProps['color']>();
  readonly variant = input<ChipProps['variant']>();
  readonly deletable = input(false);
  readonly deleted = output<Event>();

  readonly react = injectReactComponent(Chip, {
    exclude: ['deletable', 'deleted'],
    props: () => ({
      onDelete: this.deletable() ? (event: Event) => this.deleted.emit(event) : undefined,
    }),
  });
}
