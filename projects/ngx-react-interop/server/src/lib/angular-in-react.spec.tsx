import {
  ChangeDetectionStrategy,
  Component,
  ErrorHandler,
  TemplateRef,
  contentChild,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, Suspense, use, type ReactNode } from 'react';
import { AngularComponent, AngularTemplate } from 'ngx-react-interop/react';
import { ReactSlot, injectReactComponent } from 'ngx-react-interop';
import { renderOnServer } from '../../../test/server';

const Level = createContext('root');

function Button({ startIcon, children }: { startIcon?: ReactNode; children?: ReactNode }) {
  return (
    <button>
      <i className="start">{startIcon}</i>
      {children}
    </button>
  );
}
function Provider({ children }: { children?: ReactNode }) {
  return <Level value="provided">{children}</Level>;
}
function ContextProbe() {
  return <u>{use(Level)}</u>;
}

@Component({
  selector: 'test-button',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonBridge {
  readonly react = injectReactComponent(Button);
}
@Component({
  selector: 'test-provider',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProviderBridge {
  readonly react = injectReactComponent(Provider);
}
@Component({
  selector: 'test-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProbeBridge {
  readonly react = injectReactComponent(ContextProbe);
}

@Component({
  selector: 'test-price',
  template: '<b class="price">{{ price() }}</b>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Price {
  readonly price = input(0);
}
@Component({
  selector: 'test-broken',
  template: '',
})
class Broken {
  constructor() {
    throw new Error('broken constructor');
  }
}

const q = (fixture: { nativeElement: unknown }) => fixture.nativeElement as HTMLElement;
afterEach(() => TestBed.resetTestingModule());

describe('Angular views inside React on the server', () => {
  it('renders a reactSlot template at the slot position', async () => {
    @Component({
      imports: [ButtonBridge, ReactSlot],
      template:
        '<test-button><ng-template reactSlot="startIcon"><em>icon</em></ng-template>Save</test-button>',
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('button i.start em')?.textContent).toBe('icon');
    expect(el.querySelector('button')?.textContent).toContain('Save');
    expect(el.innerHTML).not.toContain('nri-ssr-portal');
  });

  it('creates a separate view with its own $implicit for each render-prop call', async () => {
    function List({ renderItem }: { renderItem?: (value: string) => ReactNode }) {
      return (
        <ul>
          {['a', 'b', 'c'].map((v) => (
            <li key={v}>{renderItem?.(v)}</li>
          ))}
        </ul>
      );
    }
    @Component({
      selector: 'test-list',
      template: '<ng-content />',
      imports: [ReactSlot],
    })
    class ListBridge {
      readonly react = injectReactComponent(List);
    }
    @Component({
      imports: [ListBridge, ReactSlot],
      template: `<test-list>
        <ng-template reactSlot="renderItem" [reactSlotParams]="['value']" let-value
          ><b>{{ value }}!</b></ng-template
        >
      </test-list>`,
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect([...el.querySelectorAll('li b')].map((b) => b.textContent)).toEqual(['a!', 'b!', 'c!']);
  });

  it('renders <AngularTemplate> and <AngularComponent> with inputs', async () => {
    function Card({ template }: { template?: TemplateRef<unknown> }) {
      return (
        <div>
          {template && <AngularTemplate template={template} />}
          <AngularComponent component={Price} inputs={{ price: 42 }} />
        </div>
      );
    }
    @Component({
      selector: 'test-card',
      template: '<ng-template #tpl><s>tpl</s></ng-template>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class CardBridge {
      readonly tpl = contentChild(TemplateRef);
      readonly react = injectReactComponent(Card, { props: () => ({ template: this.tpl() }) });
    }
    @Component({
      imports: [CardBridge],
      template: '<test-card><ng-template><s>from angular</s></ng-template></test-card>',
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('s')?.textContent).toBe('from angular');
    expect(el.querySelector('b.price')?.textContent).toBe('42');
  });

  it('renders a bridge inside a slot template with the React context of that position', async () => {
    @Component({
      imports: [ButtonBridge, ProviderBridge, ProbeBridge, ReactSlot],
      template: `<test-provider>
        <test-button>
          <ng-template reactSlot="startIcon"><test-probe /></ng-template>
        </test-button>
      </test-provider>`,
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('button i.start test-probe u')?.textContent).toBe('provided');
    expect(el.innerHTML).not.toContain('nri-ssr-portal');
  });

  it('does not create a second view when React retries after suspending', async () => {
    let creations = 0;
    @Component({ selector: 'test-counted', template: 'x' })
    class Counted {
      constructor() {
        creations++;
      }
    }
    const data = new Promise<string>((resolve) => setTimeout(() => resolve('done'), 20));
    function Suspending() {
      return (
        <Suspense fallback={null}>
          <AngularComponent component={Counted} />
          <Waiter />
        </Suspense>
      );
    }
    function Waiter() {
      return <p>{use(data)}</p>;
    }
    @Component({ selector: 'test-suspending', template: '' })
    class SuspendingBridge {
      readonly react = injectReactComponent(Suspending);
    }
    @Component({ imports: [SuspendingBridge], template: '<test-suspending />' })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('p')?.textContent).toBe('done');
    expect(creations).toBe(1);
  });

  it('reports a failing Angular component and still renders the other bridges', async () => {
    function Failing() {
      return <AngularComponent component={Broken} />;
    }
    @Component({ selector: 'test-failing', template: '' })
    class FailingBridge {
      readonly react = injectReactComponent(Failing);
    }
    @Component({
      imports: [FailingBridge, ButtonBridge],
      template: '<test-failing /><test-button>ok</test-button>',
    })
    class Host {}
    const handleError = vi.fn();
    const el = q(
      await renderOnServer(Host, [{ provide: ErrorHandler, useValue: { handleError } }]),
    );
    expect(handleError).toHaveBeenCalled();
    expect(el.querySelector('test-button button')?.textContent).toContain('ok');
  });
});
