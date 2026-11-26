import { ChangeDetectionStrategy, Component, PLATFORM_ID, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, use, type ReactNode } from 'react';
import { flush } from '../../../test/act';
import { injectReactComponent } from '../bridge/inject-react-component';
import { reactProvider } from '../root/react-provider';
import { ReactScope } from './react-scope';

const Theme = createContext('default');

function ThemeProvider({ theme, children }: { theme: string; children?: ReactNode }) {
  return <Theme value={theme}>{children}</Theme>;
}
function SuffixProvider({ suffix, children }: { suffix: string; children?: ReactNode }) {
  return <Theme value={`${use(Theme)}+${suffix}`}>{children}</Theme>;
}
function Marker() {
  return <mark data-from-provider="" />;
}
function MarkerProvider({ children }: { children?: ReactNode }) {
  return (
    <>
      <Marker />
      {children}
    </>
  );
}
function Probe({ name }: { name?: string }) {
  return (
    <b>
      {name}:{use(Theme)}
    </b>
  );
}

@Component({
  selector: 'test-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProbeBridge {
  readonly name = input<string>();
  readonly react = injectReactComponent(Probe);
}

const text = (el: HTMLElement) => [...el.querySelectorAll('b')].map((b) => b.textContent);

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await flush();
  return { host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

afterEach(() => TestBed.resetTestingModule());

describe('<react-scope>', () => {
  @Component({
    imports: [ReactScope, ProbeBridge],
    template: `
      <test-probe name="outside" />
      @if (shown()) {
        <react-scope [providers]="providers()">
          <div><test-probe name="inside" /></div>
          <react-scope [providers]="inner">
            <test-probe name="nested" />
          </react-scope>
        </react-scope>
      }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class Host {
    readonly shown = signal(true);
    readonly theme = signal('dark');
    readonly providers = signal([reactProvider(ThemeProvider, () => ({ theme: this.theme() }))]);
    readonly inner = [reactProvider(SuffixProvider, { suffix: 'compact' })];
  }

  it('gives its providers to bridges inside it only, nesting like React', async () => {
    const { el } = await render(Host);
    expect(text(el)).toEqual(['outside:default', 'inside:dark', 'nested:dark+compact']);
  });

  it('re-renders providers when signals in their props change', async () => {
    const { el, host } = await render(Host);
    const inside = el.querySelector('div b');

    host.theme.set('light');
    await flush();

    expect(el.querySelector('div b')).toBe(inside);
    expect(text(el)).toEqual(['outside:default', 'inside:light', 'nested:light+compact']);
  });

  it('renders a new providers array', async () => {
    const { el, host } = await render(Host);
    host.providers.set([reactProvider(ThemeProvider, { theme: 'contrast' })]);
    await flush();
    expect(text(el)).toEqual(['outside:default', 'inside:contrast', 'nested:contrast+compact']);
  });

  it('puts DOM rendered by providers into the scope element', async () => {
    @Component({
      imports: [ReactScope],
      template: `<react-scope [providers]="providers" />`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class WithMarker {
      readonly providers = [reactProvider(MarkerProvider)];
    }
    const { el } = await render(WithMarker);
    expect(el.querySelector('react-scope > mark[data-from-provider]')).not.toBeNull();
  });

  it('unmounts with its element', async () => {
    const { el, host } = await render(Host);
    host.shown.set(false);
    await flush();
    expect(text(el)).toEqual(['outside:default']);
  });

  it('renders nothing on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const { el } = await render(Host);
    expect(el.querySelectorAll('b')).toHaveLength(0);
  });
});
