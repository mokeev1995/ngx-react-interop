import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectReactComponent } from 'ngx-react-interop';
import { ProductInfo } from './product-info';

@Component({
  selector: 'app-product-page',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductPage {
  readonly react = injectReactComponent(ProductInfo);
}
