import { ApplicationRef, Directive, forwardRef, inject, input, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { contributeReactProps } from 'ngx-react-interop';

/** How a React component's value, change and blur props map to a form control. */
export interface ReactValueAccessorOptions {
  /** Prop that receives the control value. Default `'value'`. */
  readonly valueProp?: string;
  /** Callback prop that reports a change. Default `'onChange'`. */
  readonly changeProp?: string;
  /** Callback prop that reports blur (marks the control touched). Default `'onBlur'`. */
  readonly blurProp?: string;
  /** Prop that receives the disabled state. Default `'disabled'`. */
  readonly disabledProp?: string;
  /**
   * Turns the change callback's arguments into the control value. Default: the `target.value` of
   * a DOM-like event, otherwise the first argument.
   */
  readonly extract?: (...args: never[]) => unknown;
}

function defaultExtract(first: unknown): unknown {
  const target = (first as { target?: { value?: unknown } } | null)?.target;
  return target && typeof target === 'object' && 'value' in target ? target.value : first;
}

/**
 * Connects any bridged React component to Angular forms (`formControl`, `formControlName`,
 * `ngModel`) as a `ControlValueAccessor`. Add it to the bridge element:
 *
 * ```html
 * <mui-text-field formControlName="email" reactValueAccessor />
 * <mui-checkbox [formControl]="agree" [reactValueAccessor]="{ valueProp: 'checked', changeProp: 'onChange' }" />
 * ```
 *
 * Props are contributed through {@link contributeReactProps}, so the bridge itself is unchanged.
 */
@Directive({
  selector: '[reactValueAccessor]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ReactValueAccessor), multi: true },
  ],
})
export class ReactValueAccessor implements ControlValueAccessor {
  /** Prop names and value extraction; all optional. */
  readonly reactValueAccessor = input<ReactValueAccessorOptions | ''>('');

  private readonly value = signal<unknown>(undefined);
  private readonly disabled = signal(false);
  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    const appRef = inject(ApplicationRef);
    const options = () => this.reactValueAccessor() || {};
    contributeReactProps(() => {
      const {
        valueProp = 'value',
        changeProp = 'onChange',
        blurProp = 'onBlur',
        disabledProp = 'disabled',
      } = options();
      return {
        [valueProp]: this.value() ?? '',
        // Only contributed when disabled, so the bridge's own `disabled` input still works.
        ...(this.disabled() ? { [disabledProp]: true } : {}),
        [changeProp]: (...args: unknown[]) => {
          const extract = (options().extract ?? defaultExtract) as (...a: unknown[]) => unknown;
          const next = extract(...args);
          this.value.set(next);
          this.onChange(next);
          // Re-render synchronously so a controlled input does not drop fast keystrokes.
          appRef.tick();
        },
        [blurProp]: () => this.onTouched(),
      };
    });
  }

  writeValue(value: unknown): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
