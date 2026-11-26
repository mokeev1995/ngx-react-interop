import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import Button, { type ButtonProps } from '@mui/material/Button';
import { injectReactComponent } from 'ngx-react-interop';

/**
 * MUI `Button`: inputs become props, `clicked` becomes `onClick`. Content (or `label`) is the
 * button text; `<ng-template reactSlot="startIcon">` / `endIcon` add icons.
 */
@Component({
  selector: 'mui-button',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiButton {
  readonly label = input<string>();
  readonly variant = input<ButtonProps['variant']>();
  readonly color = input<ButtonProps['color']>();
  readonly size = input<ButtonProps['size']>();
  readonly disabled = input<boolean>();
  readonly clicked = output<MouseEvent>();

  readonly react = injectReactComponent(Button, {
    exclude: ['label'],
    outputs: { clicked: 'onClick' },
    props: () => ({ children: this.label() }),
  });
}
