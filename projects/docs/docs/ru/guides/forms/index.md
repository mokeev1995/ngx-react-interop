---
keyword: FormsRuPage
---

React-поля работают с обоими API форм Angular. Импортируйте из `ngx-react-interop/forms`.

## Reactive и template-driven формы

Добавьте `reactValueAccessor` на элемент моста. Он работает как `ControlValueAccessor`, поэтому подходят `formControl`, `formControlName` и `ngModel`, включая значение, disabled и touched по blur.

{{ NgDocActions.demo("ReactiveFormsDemo", { expanded: true }) }}

Значения по умолчанию подходят для DOM-подобных полей: prop `value`, callback `onChange(event)` (значение — `event.target.value`), `onBlur`, `disabled`. Для других компонентов передайте опции:

```html
<mui-checkbox
  [formControl]="agree"
  [reactValueAccessor]="{ valueProp: 'checked', changeProp: 'onChange', extract: toChecked }"
/>
```

## Signal Forms

Мост, который объявляет контракт `FormValueControl` (`value = model()`, необязательные `errors`, `disabled`, `touch`) или `FormCheckboxControl` (`checked = model()`), привязывается через `[formField]`. Дополнительная директива не нужна. `formErrorProps(errors, { touched })` превращает ошибки валидации в `error` и `helperText` MUI.

{{ NgDocActions.demo("SignalFormsDemo", { expanded: true }) }}

## Заметки

- Управляемые поля: callback-и синхронно запускают проверку Angular (ADR 0010), поэтому быстрый набор не теряет символы.
- `OnPush`-представления обновляются только от сигналов: выставляйте состояние контрола через `toSignal(control.events)`.
