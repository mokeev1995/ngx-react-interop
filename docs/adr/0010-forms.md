# 0010. Forms: `ReactValueAccessor`, Signal Forms bridges and synchronous flush

Status: Accepted

## Context

React form fields (MUI `TextField`, `Checkbox`) must work with Angular's Reactive/template-driven forms and with Signal Forms, without a wrapper per field.

## Decision

- **Reactive / template-driven forms:** the `ReactValueAccessor` directive (`[reactValueAccessor]`, `/forms`) is a `ControlValueAccessor` that contributes props through `contributeReactProps` (ADR 0003). Prop names (`valueProp`, `changeProp`, `blurProp`, `disabledProp`) and `extract` are configurable; the defaults fit DOM-style `onChange(event)` fields. `disabled` is contributed only when the control is disabled, so the bridge's own `disabled` input keeps working.
- **Signal Forms:** no directive is needed. A bridge that declares the `FormValueControl` (`value = model()`) or `FormCheckboxControl` (`checked = model()`) contract is bound by `[formField]`; `injectReactComponent` already maps its inputs to props and `model()`/`touch` to callbacks. `formErrorProps(errors, { touched })` turns `errors` into `error` and `helperText`.
- **Synchronous flush:** after a React callback sets an output/model (and after `ReactValueAccessor`'s change callback) the bridge calls `ApplicationRef.tick()`. Angular effects otherwise run after React has finished the event, so a controlled `<input>` is reset to its old value and fast keystrokes are lost. Ticking inside the event lets the new props reach React in the same batch.

## Consequences

- One change detection pass per React event that emits. It is cheap for typical UI events; high-frequency events (`onMouseMove`) should not be bridged to outputs.
- `ApplicationRef.tick()` must not be called while Angular is already ticking: callbacks run from React events, not from Angular effects.
