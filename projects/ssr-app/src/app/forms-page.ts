import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MuiTextField } from '../../../showcase/src/bridges/mui/text-field';

/** A Signal Forms field bound to a MUI TextField: value and validation message in the HTML. */
@Component({
  selector: 'app-forms-page',
  imports: [FormField, MuiTextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<mui-text-field [formField]="f.name" label="Name" />',
})
export class FormsPage {
  private readonly model = signal({ name: 'Ada' });
  protected readonly f = form(this.model, (path) => {
    required(path.name, { message: 'Name is required' });
  });
}
