// snippet-from-file="../../../../showcase/src/bridges/mui/autocomplete.ts" "mui-autocomplete.ts"
// snippet-from-file="../../../../showcase/src/examples/country-picker.ts" "country-picker.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CountryPicker } from '@showcase/examples/country-picker';

/** Render props that spread the component props (`Autocomplete.renderOption`) use `AngularTemplate`. */
@Component({
  selector: 'demo-option-templates',
  imports: [CountryPicker],
  template: `
    <app-country-picker [showCapitals]="showCapitals()" />
    <label
      ><input
        type="checkbox"
        #showCapitalsBox
        [checked]="showCapitals()"
        (change)="showCapitals.set(showCapitalsBox.checked)"
      />
      showCapitals</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OptionTemplatesDemo {
  protected readonly showCapitals = signal(true);
}
