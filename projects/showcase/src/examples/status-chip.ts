import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import Chip, { type ChipProps } from '@mui/material/Chip';
import { ReactComponentHost } from 'ngx-react-interop';

/** Uses MUI `Chip` directly through `<react-component>`, without a bridge class. */
@Component({
  selector: 'app-status-chip',
  imports: [ReactComponentHost],
  template: `<react-component [component]="Chip" [props]="{ label: label(), color: color() }" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusChip {
  readonly label = input('');
  readonly color = input<ChipProps['color']>('default');
  protected readonly Chip = Chip;
}
