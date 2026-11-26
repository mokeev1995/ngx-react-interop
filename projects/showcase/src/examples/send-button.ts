import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactSlot } from 'ngx-react-interop';
import { MuiButton } from '../bridges/mui/button';
import { Icon } from './icon';

/** Angular components as MUI Button `startIcon` / `endIcon` slots, shown conditionally. */
@Component({
  selector: 'app-send-button',
  imports: [MuiButton, ReactSlot, Icon],
  template: `
    <mui-button variant="outlined">
      @if (startIcon()) {
        <ng-template reactSlot="startIcon"><app-icon name="save" /></ng-template>
      }
      @if (endIcon()) {
        <ng-template reactSlot="endIcon"><app-icon name="send" /></ng-template>
      }
      {{ label() }}
    </mui-button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendButton {
  readonly label = input('Send');
  readonly startIcon = input(true);
  readonly endIcon = input(false);
}
