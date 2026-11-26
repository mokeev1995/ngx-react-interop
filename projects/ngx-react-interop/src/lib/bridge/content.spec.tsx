import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  cloneElement,
  createContext,
  use,
  useRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { AngularComponent } from 'ngx-react-interop/react';
import { flush } from '../../../test/act';
import { injectReactComponent } from './inject-react-component';

const Density = createContext('normal');

function List({ dense = false, children }: { dense?: boolean; children?: ReactNode }) {
  return (
    <Density value={dense ? 'dense' : 'normal'}>
      <ul>{children}</ul>
    </Density>
  );
}
function Item({ label }: { label?: string }) {
  return (
    <li>
      {label}:{use(Density)}
    </li>
  );
}
function Card({ children = 'empty' }: { children?: ReactNode }) {
  return (
    <article>
      <header>card</header>
      {children}
    </article>
  );
}
function Toggle({ show, children }: { show?: boolean; children?: ReactNode }) {
  return show ? <section>{children}</section> : <i>hidden</i>;
}

@Component({
  selector: 'test-list',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ListBridge {
  readonly dense = input<boolean>();
  readonly react = injectReactComponent(List);
}

@Component({
  selector: 'test-item',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ItemBridge {
  readonly label = input<string>();
  readonly react = injectReactComponent(Item);
}

@Component({
  selector: 'test-card',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CardBridge {
  readonly title = input<string>();
  readonly react = injectReactComponent(Card, {
    exclude: ['title'],
    props: () => ({ children: this.title() }),
  });
}

@Component({
  selector: 'test-toggle',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ToggleBridge {
  readonly show = input<boolean>();
  readonly react = injectReactComponent(Toggle);
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await flush();
  return { host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement, fixture };
}

afterEach(() => TestBed.resetTestingModule());

describe('nested bridges', () => {
  @Component({
    imports: [ListBridge, ItemBridge],
    template: `
      <test-list [dense]="dense()">
        <test-item label="a" />
        @if (second()) {
          <test-item label="b" />
        }
      </test-list>
      <test-item label="outside" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class Host {
    readonly dense = signal(true);
    readonly second = signal(false);
  }

  it('render inside the parent React component and see its context', async () => {
    const { el } = await render(Host);
    const items = [...el.querySelectorAll('test-list li')].map((li) => li.textContent);
    expect(items).toEqual(['a:dense']);
    expect(el.querySelector('test-list ul test-item li')?.textContent).toBe('a:dense');
  });

  it('follow context changes of the parent', async () => {
    const { el, host } = await render(Host);
    host.dense.set(false);
    await flush();
    expect(el.querySelector('test-list li')?.textContent).toBe('a:normal');
  });

  it('mount and unmount with Angular control flow', async () => {
    const { el, host } = await render(Host);
    host.second.set(true);
    await flush();
    expect([...el.querySelectorAll('test-list li')].map((li) => li.textContent)).toEqual([
      'a:dense',
      'b:dense',
    ]);

    host.second.set(false);
    await flush();
    expect(el.querySelectorAll('test-list li')).toHaveLength(1);
  });

  it('keep rendering at the root when not nested', async () => {
    const { el } = await render(Host);
    expect(el.querySelector('test-item:not(test-list *) li')?.textContent).toBe('outside:normal');
  });
});

describe('ng-content → children', () => {
  @Component({
    imports: [CardBridge],
    template: `
      <test-card [title]="title()">
        <b>count {{ count() }}</b>
        @if (extra()) {
          <em>extra</em>
        }
      </test-card>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class Host {
    readonly title = signal<string | undefined>(undefined);
    readonly count = signal(1);
    readonly extra = signal(false);
  }

  it('renders projected content where the React component renders children', async () => {
    const { el } = await render(Host);
    expect(el.querySelector('test-card article > header + span > b')?.textContent).toBe('count 1');
  });

  it('keeps Angular bindings and control flow working inside React', async () => {
    const { el, host } = await render(Host);
    const bold = el.querySelector('article b');

    host.count.set(2);
    host.extra.set(true);
    await flush();

    expect(el.querySelector('article b')).toBe(bold);
    expect(bold?.textContent).toBe('count 2');
    expect(el.querySelector('article em')?.textContent).toBe('extra');
  });

  it('lets an explicit children prop win, but not an undefined one', async () => {
    const { el, host } = await render(Host);
    host.title.set('from props');
    await flush();
    expect(el.querySelector('article')?.textContent).toBe('cardfrom props');

    host.title.set(undefined);
    await flush();
    expect(el.querySelector('article b')?.textContent).toBe('count 1');
  });

  it('passes no children when there is no content, so React defaults apply', async () => {
    @Component({
      imports: [CardBridge],
      template: '<test-card>  </test-card>',
      preserveWhitespaces: true,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Empty {}
    const { el } = await render(Empty);
    expect(el.querySelector('article')?.textContent).toBe('cardempty');
  });

  it('detaches content while React does not render children, and brings it back', async () => {
    @Component({
      imports: [ToggleBridge],
      template: '<test-toggle [show]="show()"><b>content</b></test-toggle>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Toggled {
      readonly show = signal(true);
    }
    const { el, host } = await render(Toggled);
    const bold = el.querySelector('section b');
    expect(bold).not.toBeNull();

    host.show.set(false);
    await flush();
    expect(el.querySelector('test-toggle')?.textContent).toBe('hidden');

    host.show.set(true);
    await flush();
    expect(el.querySelector('section b')).toBe(bold);
  });

  it('mounts bridges added while the content is hidden in the right React position', async () => {
    @Component({
      imports: [ToggleBridge, ListBridge, ItemBridge],
      template: `<test-list [dense]="true">
        <test-toggle [show]="show()">
          @if (item()) {
            <test-item label="late" />
          }
        </test-toggle>
      </test-list>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Late {
      readonly show = signal(false);
      readonly item = signal(false);
    }
    const { el, host } = await render(Late);

    host.item.set(true);
    await flush();
    host.show.set(true);
    await flush();

    expect(el.querySelector('test-list section li')?.textContent).toBe('late:dense');
  });

  it('keeps nodes control flow added while shown across hide and show', async () => {
    @Component({
      imports: [ToggleBridge],
      template: `<test-toggle [show]="show()">
        @if (extra()) {
          <em>extra</em>
        }
      </test-toggle>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Extra {
      readonly show = signal(true);
      readonly extra = signal(false);
    }
    const { el, host } = await render(Extra);
    host.extra.set(true);
    await flush();

    host.show.set(false);
    await flush();
    host.show.set(true);
    await flush();

    expect(el.querySelector('section em')?.textContent).toBe('extra');
  });

  it('accepts props and a ref from a parent that clones its child (like Tooltip)', async () => {
    let received: HTMLElement | null = null;
    function Decorate({ children }: { children?: ReactNode }) {
      return cloneElement(children as ReactElement<{ ref?: unknown; title?: string }>, {
        title: 'decorated',
        ref: (element: HTMLElement | null) => {
          received = element;
        },
      });
    }
    @Component({
      selector: 'test-decorate',
      template: '<ng-content />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class DecorateBridge {
      readonly react = injectReactComponent(Decorate);
    }
    @Component({
      imports: [DecorateBridge],
      template: '<test-decorate><b>content</b></test-decorate>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {}

    const { el } = await render(Host);
    const span = el.querySelector('test-decorate span[data-nri-content]');

    expect(span?.getAttribute('title')).toBe('decorated');
    expect(received).toBe(span);
  });

  it('forwards an object ref to the content container', async () => {
    const holder: { ref?: RefObject<HTMLSpanElement | null> } = {};
    function WithObjectRef({ children }: { children?: ReactNode }) {
      const ref = useRef<HTMLSpanElement | null>(null);
      holder.ref = ref;
      return cloneElement(children as ReactElement<{ ref?: unknown }>, { ref });
    }
    @Component({
      selector: 'test-object-ref',
      template: '<ng-content />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class ObjectRefBridge {
      readonly react = injectReactComponent(WithObjectRef);
    }
    @Component({
      imports: [ObjectRefBridge],
      template: '<test-object-ref><b>x</b></test-object-ref>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {}

    const { el } = await render(Host);

    expect(holder.ref?.current).toBe(el.querySelector('test-object-ref span[data-nri-content]'));
  });
});

describe('bridges inside Angular components rendered by React', () => {
  it('mount on their own, without manual change detection', async () => {
    @Component({
      selector: 'test-inner',
      imports: [ItemBridge],
      template: '<test-item label="inner" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Inner {}
    function Outer() {
      return (
        <Density value="outer">
          <AngularComponent component={Inner} />
        </Density>
      );
    }
    @Component({
      selector: 'test-outer',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class OuterBridge {
      readonly react = injectReactComponent(Outer);
    }

    const fixture = TestBed.createComponent(OuterBridge);
    const el = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() =>
      expect(el.querySelector('test-inner li')?.textContent).toBe('inner:outer'),
    );
  });
});
