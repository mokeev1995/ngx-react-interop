import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MuiChip } from '../bridges/mui/chip';

/** An Angular component used from React (and itself using a bridge). */
@Component({
  selector: 'app-price-tag',
  imports: [MuiChip],
  template: `
    <span class="price">{{ formatted() }}</span>
    <mui-chip label="Angular inside React" color="primary" variant="outlined" />
    <button type="button" (click)="discountRequested.emit('SAVE10')">Apply SAVE10</button>
  `,
  styles: '.price { font-size: 1.5rem; margin-right: 8px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceTag {
  readonly price = input(0);
  readonly discountRequested = output<string>();
  protected readonly formatted = computed(() =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(this.price()),
  );
}
