import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  Injector,
  OnDestroy,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/react';
import { flush } from '../../../test/act';
import { withInjector } from '../../../test/with-injector';
import { AngularComponent } from './angular-component';

const PREFIX = new InjectionToken<string>('PREFIX');
let destroyed = 0;

@Component({
  selector: 'test-greeting',
  template: `<button type="button" (click)="greeted.emit(name())">{{ prefix }} {{ name() }}</button>
    <input [value]="volume()" (input)="volume.set(+$any($event.target).value)" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Greeting implements OnDestroy {
  readonly name = input('nobody');
  readonly volume = model(0);
  readonly greeted = output<string>();
  protected readonly prefix = inject(PREFIX, { optional: true }) ?? 'Hello';

  ngOnDestroy(): void {
    destroyed++;
  }
}

beforeEach(() => {
  destroyed = 0;
});

function injectorWith(prefix: string) {
  return Injector.create({
    providers: [{ provide: PREFIX, useValue: prefix }],
    parent: TestBed.inject(Injector),
  });
}

describe('AngularComponent', () => {
  it('renders an Angular component with inputs where it is placed', async () => {
    const { container } = render(
      <p>
        <AngularComponent component={Greeting} inputs={{ name: 'Ann' }} />
      </p>,
      { wrapper: withInjector() },
    );
    await flush();

    expect(container.querySelector('p test-greeting button')?.textContent).toBe('Hello Ann');
  });

  it('updates inputs in place', async () => {
    const view = (name: string) => <AngularComponent component={Greeting} inputs={{ name }} />;
    const { container, rerender } = render(view('Ann'), { wrapper: withInjector() });
    await flush();
    const button = container.querySelector('button');

    rerender(view('Bob'));
    await flush();

    expect(container.querySelector('button')).toBe(button);
    expect(button?.textContent).toBe('Hello Bob');
  });

  it('calls the latest output callbacks, including model changes', async () => {
    const calls: string[] = [];
    const view = (tag: string) => (
      <AngularComponent
        component={Greeting}
        inputs={{ name: 'Ann' }}
        outputs={{
          greeted: (value: string) => calls.push(`${tag}:${value}`),
          volumeChange: (value: number) => calls.push(`${tag}:volume ${value}`),
        }}
      />
    );
    const { container, rerender } = render(view('first'), { wrapper: withInjector() });
    await flush();
    rerender(view('second'));
    await flush();

    container.querySelector('button')?.click();
    const field = container.querySelector('input') as HTMLInputElement;
    field.value = '7';
    field.dispatchEvent(new Event('input'));

    expect(calls).toEqual(['second:Ann', 'second:volume 7']);
  });

  it('uses the injector of the surrounding bridge', async () => {
    const { container } = render(<AngularComponent component={Greeting} />, {
      wrapper: withInjector(injectorWith('Hi')),
    });
    await flush();
    expect(container.querySelector('button')?.textContent).toBe('Hi nobody');
  });

  it('destroys the component on unmount, symmetrically in StrictMode', async () => {
    const { container, unmount } = render(<AngularComponent component={Greeting} />, {
      wrapper: withInjector(),
    });
    await flush();
    const beforeUnmount = destroyed;

    unmount();

    expect(destroyed).toBe(beforeUnmount + 1);
    expect(container.querySelector('test-greeting')).toBeNull();
  });
});
