import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { form, FormField, required, minLength } from '@angular/forms/signals';
import { MuiCheckbox } from '../bridges/mui/checkbox';
import { MuiTextField } from '../bridges/mui/text-field';
import { t } from '../i18n/t';

/** Signal Forms bound to MUI controls: validation errors become `helperText`. */
@Component({
  selector: 'app-signup-form',
  imports: [FormField, MuiTextField, MuiCheckbox],
  template: `
    <mui-text-field [formField]="signup.name" [label]="t('signup.name')" />
    <mui-checkbox [formField]="signup.agree" [label]="t('signup.agree')" />
    <p>
      {{ t('signup.model') }} <output>{{ model().name }}|{{ model().agree }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupForm {
  protected readonly t = t;
  readonly initialName = input('');
  protected readonly model = signal({ name: '', agree: false });
  protected readonly signup = form(this.model, (path) => {
    required(path.name, { message: () => t('signup.required') });
    minLength(path.name, 3, { message: () => t('signup.minLength') });
  });
}
