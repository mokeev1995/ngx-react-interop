import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { form, FormField, required, minLength } from '@angular/forms/signals';
import { MuiCheckbox } from '../bridges/mui/checkbox';
import { MuiTextField } from '../bridges/mui/text-field';

/** Signal Forms bound to MUI controls: validation errors become `helperText`. */
@Component({
  selector: 'app-signup-form',
  imports: [FormField, MuiTextField, MuiCheckbox],
  template: `
    <mui-text-field [formField]="signup.name" label="Name" />
    <mui-checkbox [formField]="signup.agree" label="I agree" />
    <p>
      Model: <output>{{ model().name }}|{{ model().agree }}</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupForm {
  readonly initialName = input('');
  protected readonly model = signal({ name: '', agree: false });
  protected readonly signup = form(this.model, (path) => {
    required(path.name, { message: 'Name is required' });
    minLength(path.name, 3, { message: 'At least 3 characters' });
  });
}
