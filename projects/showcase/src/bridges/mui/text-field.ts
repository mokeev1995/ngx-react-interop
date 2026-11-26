import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import TextField from '@mui/material/TextField';
import { injectReactComponent } from 'ngx-react-interop';
import { formErrorProps } from 'ngx-react-interop/forms';

/**
 * MUI `TextField` as a form control. It satisfies Signal Forms' `FormValueControl` (`value`,
 * `errors`, `disabled`, `touch`), so `[formField]` binds it. With Reactive or template-driven forms
 * add `reactValueAccessor` to the element instead.
 */
@Component({
  selector: 'mui-text-field',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiTextField implements FormValueControl<string> {
  readonly value = model('');
  readonly label = input<string>();
  readonly disabled = input(false);
  readonly required = input(false);
  readonly touched = input<boolean>(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output();

  readonly react = injectReactComponent(TextField, {
    exclude: ['errors', 'touched'],
    outputs: {
      valueChange: { prop: 'onChange', map: (event) => event.target.value },
      touch: 'onBlur',
    },
    props: () => formErrorProps(this.errors(), { touched: this.touched() }),
  });
}
