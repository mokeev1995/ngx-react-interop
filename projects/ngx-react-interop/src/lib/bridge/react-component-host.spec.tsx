import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentType, ReactNode } from 'react';
import { flush } from '../../../test/act';
import { ReactComponentHost } from './react-component-host';

function Hello({ name, onGreet }: { name: string; onGreet?: (text: string) => void }) {
  return <button onClick={() => onGreet?.(`hi ${name}`)}>hello {name}</button>;
}
function Bye({ name }: { name: string }) {
  return <i>bye {name}</i>;
}

@Component({
  imports: [ReactComponentHost],
  template: '<react-component [component]="component()" [props]="props()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly component = signal<ComponentType<any>>(Hello);
  readonly greetings: string[] = [];
  readonly props = signal<object>({ name: 'Ann', onGreet: (t: string) => this.greetings.push(t) });
}

afterEach(() => TestBed.resetTestingModule());

describe('ReactComponentHost (<react-component>)', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await flush();
    return { host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('renders the given component with the given props', async () => {
    const { el, host } = await render();
    const button = el.querySelector('react-component > button') as HTMLButtonElement;
    expect(button.textContent).toBe('hello Ann');

    button.click();
    expect(host.greetings).toEqual(['hi Ann']);
  });

  it('updates props in place', async () => {
    const { el, host } = await render();
    const before = el.querySelector('button');

    host.props.set({ name: 'Bob' });
    await flush();

    expect(el.querySelector('button')).toBe(before);
    expect(before?.textContent).toBe('hello Bob');
  });

  it('renders another component when the component input changes', async () => {
    const { el, host } = await render();

    host.component.set(Bye);
    await flush();

    expect(el.querySelector('react-component')?.innerHTML).toBe('<i>bye Ann</i>');
  });

  it('passes projected content as children', async () => {
    function Box({ children }: { children?: ReactNode }) {
      return <section>{children}</section>;
    }
    @Component({
      imports: [ReactComponentHost],
      template: '<react-component [component]="Box"><b>inside</b></react-component>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class WithContent {
      protected readonly Box = Box;
    }
    const fixture = TestBed.createComponent(WithContent);
    await flush();

    expect((fixture.nativeElement as HTMLElement).querySelector('section b')?.textContent).toBe(
      'inside',
    );
  });
});
