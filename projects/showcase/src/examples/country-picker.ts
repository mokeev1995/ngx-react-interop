import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MuiAutocomplete, type AutocompleteOption } from '../bridges/mui/autocomplete';

const COUNTRIES = [
  { label: 'Japan', code: 'JP', capital: 'Tokyo' },
  { label: 'Kenya', code: 'KE', capital: 'Nairobi' },
  { label: 'Norway', code: 'NO', capital: 'Oslo' },
  { label: 'Peru', code: 'PE', capital: 'Lima' },
];

/** MUI Autocomplete whose options are rendered by an Angular template. */
@Component({
  selector: 'app-country-picker',
  imports: [MuiAutocomplete],
  template: `
    <mui-autocomplete label="Country" [options]="options()" [(value)]="country">
      <ng-template #option let-option>
        <strong>{{ option.code }}</strong>&nbsp;{{ option.label }}
        @if (showCapitals()) {
          <small>&nbsp;· {{ option.capital }}</small>
        }
      </ng-template>
    </mui-autocomplete>
    <p>
      Angular value: <output>{{ country()?.label ?? 'none' }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountryPicker {
  readonly showCapitals = input(true);
  protected readonly options = computed(() => COUNTRIES);
  protected readonly country = signal<AutocompleteOption | null>(null);
}
