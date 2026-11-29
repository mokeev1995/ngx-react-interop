// snippet-from-file="../../../../showcase/src/bridges/mui/text-field.ts" "mui-text-field.ts"
// snippet-from-file="../../../../showcase/src/examples/profile-form.ts" "profile-form.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ProfileForm } from '@showcase/examples/profile-form';

/** `reactValueAccessor` turns the bridged MUI `TextField` into a `ControlValueAccessor`. */
@Component({
  selector: 'demo-reactive-forms',
  imports: [ProfileForm],
  template: `
    <app-profile-form [disabled]="disabled()" />
    <label
      ><input
        type="checkbox"
        #disabledBox
        [checked]="disabled()"
        (change)="disabled.set(disabledBox.checked)"
      />
      disabled</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReactiveFormsDemo {
  protected readonly disabled = signal(false);
}
