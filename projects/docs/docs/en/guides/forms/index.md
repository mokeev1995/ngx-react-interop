---
keyword: FormsPage
---

React form fields work with both Angular form APIs. Import from `ngx-react-interop/forms`.

## Reactive and template-driven forms

Add `reactValueAccessor` to a bridge element. It acts as a `ControlValueAccessor`, so `formControl`, `formControlName` and `ngModel` work, including value, disabled state and touched on blur.

{{ NgDocActions.demo("ReactiveFormsDemo", { expanded: true }) }}

The defaults fit DOM-style fields: prop `value`, callback `onChange(event)` (the value is `event.target.value`), `onBlur`, `disabled`. For other components pass options:

```html
<mui-checkbox
  [formControl]="agree"
  [reactValueAccessor]="{ valueProp: 'checked', changeProp: 'onChange', extract: toChecked }"
/>
```

## Signal Forms

A bridge that declares the `FormValueControl` contract (`value = model()`, optional `errors`, `disabled`, `touch`) or `FormCheckboxControl` (`checked = model()`) is bound with `[formField]`. No extra directive is needed. `formErrorProps(errors, { touched })` turns validation errors into MUI's `error` and `helperText`.

{{ NgDocActions.demo("SignalFormsDemo", { expanded: true }) }}

## Notes

- Controlled inputs: callbacks flush Angular synchronously (ADR 0010), so fast typing does not lose characters.
- `OnPush` views only update from signals: expose control state with `toSignal(control.events)`.
