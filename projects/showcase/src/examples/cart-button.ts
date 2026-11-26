import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MuiButton } from '../bridges/mui/button';

/** Angular content (with live signals) as the `children` of a MUI Button. */
@Component({
  selector: 'app-cart-button',
  imports: [MuiButton],
  template: `
    <mui-button variant="contained" (clicked)="count.set(count() + 1)">
      {{ label() }}
      @if (count() > 0) {
        <strong>&nbsp;({{ count() }})</strong>
      }
    </mui-button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartButton {
  readonly label = input('Add to cart');
  protected readonly count = signal(0);
}
