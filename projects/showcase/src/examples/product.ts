import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { ProductCard } from './product-card';

/** Angular → React (`ProductCard`) → Angular (`PriceTag`) → React (`mui-chip`). */
@Component({
  selector: 'app-product',
  imports: [ReactComponentHost],
  template: `<react-component
    [component]="ProductCard"
    [props]="{ name: name(), price: price() }"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Product {
  readonly name = input('Noise-cancelling headphones');
  readonly price = input(200);
  protected readonly ProductCard = ProductCard;
}
