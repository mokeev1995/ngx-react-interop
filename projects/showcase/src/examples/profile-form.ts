import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReactValueAccessor } from 'ngx-react-interop/forms';
import { MuiTextField } from '../bridges/mui/text-field';

/** Reactive Forms with a MUI TextField: `reactValueAccessor` makes it a ControlValueAccessor. */
@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule, ReactValueAccessor, MuiTextField],
  template: `
    <mui-text-field
      [formControl]="email"
      reactValueAccessor
      label="Email"
      [disabled]="disabled()"
    />
    <p>
      Control:
      <output>{{ state().value }} ({{ state().touched ? 'touched' : 'untouched' }})</output>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileForm {
  readonly disabled = input(false);
  protected readonly email = new FormControl('ann@example.com', {
    nonNullable: true,
    validators: Validators.email,
  });
  /** Control state as a signal: `OnPush` views only update from signals. */
  protected readonly state = toSignal(
    this.email.events.pipe(map(() => ({ value: this.email.value, touched: this.email.touched }))),
    { initialValue: { value: this.email.value, touched: this.email.touched } },
  );
}
