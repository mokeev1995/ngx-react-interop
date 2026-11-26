import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MuiChip } from '../bridges/mui/chip';
import { t } from '../i18n/t';

/** An Angular component used from React (and itself using a bridge). */
@Component({
  selector: 'app-price-tag',
  imports: [MuiChip],
  template: `
    <span class="price">{{ formatted() }}</span>
    <mui-chip [label]="t('price.chip')" color="primary" variant="outlined" />
    <button type="button" (click)="discountRequested.emit('SAVE10')">{{ t('price.apply') }}</button>
  `,
  styles: '.price { font-size: 1.5rem; margin-right: 8px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceTag {
  protected readonly t = t;
  readonly price = input(0);
  readonly discountRequested = output<string>();
  protected readonly formatted = computed(() =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(this.price()),
  );
}
