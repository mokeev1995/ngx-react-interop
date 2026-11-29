// snippet-from-file="../../../../showcase/src/bridges/mui/text-field.ts" "mui-text-field.ts"
// snippet-from-file="../../../../showcase/src/bridges/mui/checkbox.ts" "mui-checkbox.ts"
// snippet-from-file="../../../../showcase/src/examples/signup-form.ts" "signup-form.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SignupForm } from '@showcase/examples/signup-form';

/** Bridges that implement `FormValueControl` / `FormCheckboxControl` work with `[formField]`. */
@Component({
  selector: 'demo-signal-forms',
  imports: [SignupForm],
  template: ` <app-signup-form /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalFormsDemo {}
