// snippet-from-file="../../../../showcase/src/examples/cart-button.ts" "cart-button.ts"
// snippet-from-file="../../../../showcase/src/bridges/mui/button.ts" "mui-button.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CartButton } from '@showcase/examples/cart-button';

/** Projected Angular content becomes `children`; its bindings, signals and `@if` stay live. */
@Component({
  selector: 'demo-children',
  imports: [CartButton],
  template: ` <app-cart-button label="Add to cart" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChildrenDemo {}
