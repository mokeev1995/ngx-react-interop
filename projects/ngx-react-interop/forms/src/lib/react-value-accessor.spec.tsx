import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { injectReactComponent } from 'ngx-react-interop';
import { flush } from '../../../test/act';
import { ReactValueAccessor } from './react-value-accessor';

function Field(props: {
  value?: string;
  disabled?: boolean;
  onChange?: (event: { target: { value: string } }) => void;
  onBlur?: () => void;
}) {
  return (
    <input
      value={props.value ?? ''}
      disabled={props.disabled}
      onChange={props.onChange}
      onBlur={props.onBlur}
    />
  );
}

@Component({
  selector: 'test-field',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FieldBridge {
  readonly react = injectReactComponent(Field);
}

function input(el: HTMLElement): HTMLInputElement {
  return el.querySelector('input') as HTMLInputElement;
}
function type(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

afterEach(() => TestBed.resetTestingModule());

describe('ReactValueAccessor (reactive forms)', () => {
  @Component({
    imports: [FieldBridge, ReactiveFormsModule, ReactValueAccessor],
    template: '<test-field [formControl]="control" reactValueAccessor />',
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class Reactive {
    readonly control = new FormControl('start', { nonNullable: true });
  }

  async function render() {
    const fixture = TestBed.createComponent(Reactive);
    await flush();
    return { control: fixture.componentInstance.control, el: fixture.nativeElement as HTMLElement };
  }

  it('writes control values to the value prop', async () => {
    const { control, el } = await render();
    expect(input(el).value).toBe('start');

    control.setValue('next');
    await flush();
    expect(input(el).value).toBe('next');
  });

  it('reports changes from React to the control', async () => {
    const { control, el } = await render();
    type(input(el), 'typed');
    await flush();
    expect(control.value).toBe('typed');
    expect(control.dirty).toBe(true);
  });

  it('marks the control touched on blur', async () => {
    const { control, el } = await render();
    expect(control.touched).toBe(false);
    input(el).dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await flush();
    expect(control.touched).toBe(true);
  });

  it('passes the disabled state', async () => {
    const { control, el } = await render();
    control.disable();
    await flush();
    expect(input(el).disabled).toBe(true);
    control.enable();
    await flush();
    expect(input(el).disabled).toBe(false);
  });
});

describe('ReactValueAccessor (ngModel and options)', () => {
  it('works with ngModel', async () => {
    @Component({
      imports: [FieldBridge, FormsModule, ReactValueAccessor],
      template: '<test-field [(ngModel)]="name" reactValueAccessor />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Template {
      readonly name = signal('Ann');
    }
    const fixture = TestBed.createComponent(Template);
    await flush();
    await fixture.whenStable();
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    expect(input(el).value).toBe('Ann');

    type(input(el), 'Bob');
    await flush();
    expect(fixture.componentInstance.name()).toBe('Bob');
  });

  it('supports custom prop names and extraction', async () => {
    function Custom(props: {
      checked?: boolean;
      onToggle?: (next: boolean) => void;
      onLeave?: () => void;
      off?: boolean;
    }) {
      return (
        <input
          type="checkbox"
          checked={!!props.checked}
          disabled={props.off}
          onChange={(e) => props.onToggle?.(e.target.checked)}
          onBlur={props.onLeave}
        />
      );
    }
    @Component({
      selector: 'test-custom',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class CustomBridge {
      readonly react = injectReactComponent(Custom);
    }
    @Component({
      imports: [CustomBridge, ReactiveFormsModule, ReactValueAccessor],
      template: `<test-custom [formControl]="control" [reactValueAccessor]="options" />`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {
      readonly control = new FormControl(true);
      readonly options = {
        valueProp: 'checked',
        changeProp: 'onToggle',
        blurProp: 'onLeave',
        disabledProp: 'off',
      };
    }
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    expect(input(el).checked).toBe(true);

    input(el).click();
    await flush();
    expect(fixture.componentInstance.control.value).toBe(false);

    fixture.componentInstance.control.disable();
    await flush();
    expect(input(el).disabled).toBe(true);
  });
});
