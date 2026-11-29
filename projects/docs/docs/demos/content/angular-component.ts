// snippet-from-file="../../../../showcase/src/examples/product-card.tsx" "product-card.tsx"
// snippet-from-file="../../../../showcase/src/examples/price-tag.ts" "price-tag.ts"
// snippet-from-file="../../../../showcase/src/examples/product.ts" "product.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Product } from '@showcase/examples/product';

/** React code renders an Angular component with `<AngularComponent>`. */
@Component({
  selector: 'demo-angular-component',
  imports: [Product],
  template: ` <app-product name="Noise-cancelling headphones" [price]="200" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AngularComponentDemo {}
