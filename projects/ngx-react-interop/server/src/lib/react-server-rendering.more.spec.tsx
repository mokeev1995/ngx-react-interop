import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ErrorHandler,
  InjectionToken,
  input,
  output,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, use, type ReactNode } from 'react';
import {
  ReactComponentHost,
  ReactSlot,
  contributeReactProps,
  injectReactComponent,
  provideReactInterop,
  reactProvider,
  withReactProviders,
  withStrictMode,
} from 'ngx-react-interop';
import { useInject, useSignal } from 'ngx-react-interop/react';
import { renderOnServer } from '../../../test/server';

const Level = createContext(0);
function Box({
  label,
  onPick,
  children,
}: {
  label?: string;
  onPick?: () => void;
  children?: ReactNode;
}) {
  return (
    <section data-label={label} data-has-pick={onPick ? 'yes' : 'no'}>
      {children}
    </section>
  );
}
/** Like a MUI `List`: provides context that its children read. */
function Level1({ children }: { children?: ReactNode }) {
  return <Level value={use(Level) + 1}>{children}</Level>;
}
function LevelProbe() {
  return <i>{use(Level)}</i>;
}

@Component({
  selector: 'test-box',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BoxBridge {
  readonly label = input<string>();
  readonly pick = output();
  readonly react = injectReactComponent(Box, { outputs: { pick: 'onPick' } });
}
@Component({
  selector: 'test-level',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LevelBridge {
  readonly react = injectReactComponent(Level1);
}
@Component({
  selector: 'test-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProbeBridge {
  readonly react = injectReactComponent(LevelProbe);
}

const q = (fixture: { nativeElement: unknown }) => fixture.nativeElement as HTMLElement;
afterEach(() => TestBed.resetTestingModule());

describe('server rendering: props and outputs', () => {
  it('passes output callbacks as props and leaves undefined inputs out', async () => {
    @Component({ imports: [BoxBridge], template: '<test-box />' })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('section')?.getAttribute('data-has-pick')).toBe('yes');
    expect(el.querySelector('section')?.hasAttribute('data-label')).toBe(false);
  });

  it('renders <react-component>', async () => {
    @Component({
      imports: [ReactComponentHost],
      template: '<react-component [component]="box" [props]="{ label: \'x\' }" />',
    })
    class Host {
      protected readonly box = Box;
    }
    expect(
      q(await renderOnServer(Host))
        .querySelector('section')
        ?.getAttribute('data-label'),
    ).toBe('x');
  });

  it('includes props contributed by directives', async () => {
    @Directive({ selector: '[testContrib]' })
    class Contributor {
      constructor() {
        contributeReactProps(() => ({ label: 'contributed' }));
      }
    }
    @Component({ imports: [BoxBridge, Contributor], template: '<test-box testContrib />' })
    class Host {}
    expect(
      q(await renderOnServer(Host))
        .querySelector('section')
        ?.getAttribute('data-label'),
    ).toBe('contributed');
  });
});

describe('server rendering: nesting', () => {
  it('renders a nested bridge inside the parent markup, with the parent React context', async () => {
    @Component({
      imports: [LevelBridge, ProbeBridge],
      template: '<test-level><test-probe /></test-level>',
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    const probe = el.querySelector('test-level test-probe i');
    expect(probe?.textContent).toBe('1');
    expect(el.innerHTML).not.toContain('nri-ssr-portal');
  });

  it('handles three levels', async () => {
    @Component({
      imports: [LevelBridge, ProbeBridge],
      template:
        '<test-level><test-level><test-level><test-probe /></test-level></test-level></test-level>',
    })
    class Host {}
    const el = q(await renderOnServer(Host));
    expect(el.querySelector('test-probe i')?.textContent).toBe('3');
    expect(el.innerHTML).not.toContain('nri-ssr-portal');
  });
});

describe('server rendering: hooks', () => {
  it('useSignal, useInject and StrictMode render', async () => {
    const TOKEN = new InjectionToken<string>('t', { factory: () => 'injected' });
    const source = signal('from-signal');
    function Hooks() {
      return (
        <p>
          {useSignal(source)}|{useInject(TOKEN)}
        </p>
      );
    }
    @Component({ selector: 'test-hooks', template: '' })
    class HooksBridge {
      readonly react = injectReactComponent(Hooks);
    }
    @Component({ imports: [HooksBridge], template: '<test-hooks />' })
    class Host {}
    const el = q(await renderOnServer(Host, [provideReactInterop(withStrictMode())]));
    expect(el.querySelector('p')?.textContent).toBe('from-signal|injected');
  });
});

describe('server rendering: slots', () => {
  it('does not fail for a reactSlot', async () => {
    @Component({
      imports: [BoxBridge, ReactSlot],
      template: '<test-box><ng-template reactSlot="icon">i</ng-template>text</test-box>',
    })
    class Host {}
    const handleError = vi.fn();
    const el = q(
      await renderOnServer(Host, [{ provide: ErrorHandler, useValue: { handleError } }]),
    );
    expect(handleError).not.toHaveBeenCalled();
    expect(el.querySelector('section')).not.toBeNull();
  });
});

describe('server rendering: styles', () => {
  const Styles = ({ children }: { children?: ReactNode }) => (
    <>
      <style data-emotion="css x">{'.a{color:red}'}</style>
      <link rel="stylesheet" href="/a.css" />
      <title>ignored</title>
      <meta name="x" content="y" />
      <div id="toaster" />
      {children}
    </>
  );
  @Component({ imports: [BoxBridge], template: '<test-box />' })
  class Host {}

  it('hoists provider styles into <head> once and drops other root-level DOM', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = await renderOnServer(Host, [
      provideReactInterop(withReactProviders(reactProvider(Styles), reactProvider(Styles))),
    ]);
    expect(document.head.querySelectorAll('style[data-emotion="css x"]').length).toBe(1);
    expect(document.head.querySelectorAll('link[href="/a.css"]').length).toBe(1);
    expect(document.querySelector('#toaster')).toBeNull();
    expect(q(fixture).querySelector('title, meta')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('<title>/<meta>'));
    warn.mockRestore();
    document.head
      .querySelectorAll('style[data-emotion], link[href="/a.css"]')
      .forEach((n) => n.remove());
  });

  it('keeps inline styles of a bridged component in its host', async () => {
    function Inline() {
      return (
        <div>
          <style>{'.b{}'}</style>x
        </div>
      );
    }
    @Component({ selector: 'test-inline', template: '' })
    class InlineBridge {
      readonly react = injectReactComponent(Inline);
    }
    @Component({ imports: [InlineBridge], template: '<test-inline />' })
    class H {}
    expect(q(await renderOnServer(H)).querySelector('test-inline style')).not.toBeNull();
  });
});

describe('server rendering: suspense and timeout', () => {
  it('waits for Suspense data that resolves in time', async () => {
    const data = new Promise<string>((resolve) => setTimeout(() => resolve('late'), 10));
    function Slow() {
      return <b>{use(data)}</b>;
    }
    @Component({ selector: 'test-slow', template: '' })
    class SlowBridge {
      readonly react = injectReactComponent(Slow);
    }
    @Component({ imports: [SlowBridge], template: '<test-slow />' })
    class Host {}
    expect(q(await renderOnServer(Host)).querySelector('b')?.textContent).toBe('late');
  });

  it('gives up after the timeout, reports it and keeps the Angular content', async () => {
    const never = new Promise<string>(() => undefined);
    function Stuck() {
      return <b>{use(never)}</b>;
    }
    @Component({ selector: 'test-stuck', template: '<ng-content />' })
    class StuckBridge {
      readonly react = injectReactComponent(Stuck);
    }
    @Component({ imports: [StuckBridge], template: '<test-stuck>angular</test-stuck>' })
    class Host {}
    const handleError = vi.fn();
    const started = Date.now();
    const fixture = await renderOnServer(
      Host,
      [{ provide: ErrorHandler, useValue: { handleError } }],
      {
        timeout: 50,
      },
    );
    expect(Date.now() - started).toBeLessThan(1000);
    expect(handleError).toHaveBeenCalled();
    expect(q(fixture).querySelector('test-stuck')?.textContent).toBe('angular');
  });
});

describe('server rendering: mount errors', () => {
  it('reports a failing mount and renders the other bridges', async () => {
    @Component({
      imports: [ReactSlot, BoxBridge],
      template: '<ng-template reactSlot="x">y</ng-template><test-box label="ok" />',
    })
    class Host {}
    const handleError = vi.fn();
    const fixture = await renderOnServer(Host, [
      { provide: ErrorHandler, useValue: { handleError } },
    ]);
    expect(handleError).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining('reactSlot') }),
    );
    expect(q(fixture).querySelector('section')?.getAttribute('data-label')).toBe('ok');
  });
});
