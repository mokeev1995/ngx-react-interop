import {
  ChangeDetectionStrategy,
  Component,
  ErrorHandler,
  PLATFORM_ID,
  TransferState,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, use, type ReactNode } from 'react';
import { injectReactComponent } from 'ngx-react-interop';
import { ɵSERVER_RENDERED_KEY as SERVER_RENDERED_KEY } from 'ngx-react-interop';
import { provideReactInterop, reactProvider, withReactProviders } from 'ngx-react-interop';
import { ReactScope } from 'ngx-react-interop';
import { renderOnServer } from '../../../test/server';
import { provideReactInteropServer } from './provide-react-interop-server';
import { ReactServerRoot } from './react-server-root';

const Theme = createContext('default');
function ThemeProvider({ theme, children }: { theme: string; children?: ReactNode }) {
  return <Theme value={theme}>{children}</Theme>;
}

function Button({ label, children }: { label?: string; children?: ReactNode }) {
  return (
    <button data-theme={use(Theme)}>
      {label}
      {children}
    </button>
  );
}

@Component({
  selector: 'test-button',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonBridge {
  readonly label = input<string>();
  readonly react = injectReactComponent(Button);
}

@Component({
  imports: [ButtonBridge],
  template: '<test-button label="hello">content <b>bold</b></test-button>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SingleHost {}

@Component({
  imports: [ButtonBridge, ReactScope],
  template: `
    <test-button label="a" />
    <react-scope [providers]="dark"><test-button label="b" /></react-scope>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ScopedHost {
  protected readonly dark = [reactProvider(ThemeProvider, { theme: 'dark' })];
}

@Component({ template: '<p>no bridges</p>', changeDetection: ChangeDetectionStrategy.OnPush })
class PlainHost {}

const html = (fixture: { nativeElement: unknown }) =>
  (fixture.nativeElement as HTMLElement).innerHTML;

afterEach(() => TestBed.resetTestingModule());

describe('server rendering of bridges', () => {
  describe('host attributes and queue', () => {
    it('marks bridge hosts, not scope hosts', async () => {
      const fixture = await renderOnServer(ScopedHost);
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('test-button')?.hasAttribute('ngskiphydration')).toBe(true);
      expect(el.querySelector('test-button')?.hasAttribute('data-nri-ssr')).toBe(true);
      expect(el.querySelector('react-scope')?.hasAttribute('ngskiphydration')).toBe(false);
      expect(el.querySelector('react-scope')?.hasAttribute('data-nri-ssr')).toBe(false);
    });

    it('does nothing without provideReactInteropServer (ADR 0004 behaviour)', async () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const fixture = TestBed.createComponent(SingleHost);
      fixture.detectChanges();
      const host = (fixture.nativeElement as HTMLElement).querySelector('test-button')!;
      expect(host.hasAttribute('ngskiphydration')).toBe(false);
      expect(host.querySelector('button')).toBeNull();
      expect(host.textContent).toContain('content');
    });

    it('does not render or touch TransferState for a page without bridges', async () => {
      TestBed.configureTestingModule({
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }, provideReactInteropServer()],
      });
      const spy = vi.spyOn(ReactServerRoot.prototype, 'renderToHtml');
      const fixture = await renderOnServer(PlainHost);
      expect(spy).not.toHaveBeenCalled();
      expect(TestBed.inject(TransferState).get(SERVER_RENDERED_KEY, false)).toBe(false);
      expect(html(fixture)).toBe('<p>no bridges</p>');
      spy.mockRestore();
    });

    it('sets the TransferState key as soon as the first bridge is created', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }, provideReactInteropServer()],
      });
      TestBed.createComponent(SingleHost).detectChanges();
      expect(TestBed.inject(TransferState).get(SERVER_RENDERED_KEY, false)).toBe(true);
    });
  });

  describe('markup', () => {
    it('renders the component with input values and moves Angular content into children', async () => {
      const fixture = await renderOnServer(SingleHost);
      const el = fixture.nativeElement as HTMLElement;
      const host = el.querySelector('test-button')!;
      const bold = host.querySelector('b')!;
      expect(host.querySelector('button')?.textContent).toContain('hello');
      expect(host.querySelector('button')?.contains(bold)).toBe(true);
      expect(host.querySelector('button span[data-nri-content]')?.contains(bold)).toBe(true);
      expect(html(fixture)).not.toContain('nri-ssr-portal');
    });

    it('applies root providers', async () => {
      const fixture = await renderOnServer(SingleHost, [
        provideReactInterop(withReactProviders(reactProvider(ThemeProvider, { theme: 'root' }))),
      ]);
      expect((fixture.nativeElement as HTMLElement).querySelector('button')?.dataset['theme']).toBe(
        'root',
      );
    });

    it('applies <react-scope> providers only to its own bridges', async () => {
      const fixture = await renderOnServer(ScopedHost);
      const themes = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].map(
        (b) => b.dataset['theme'],
      );
      expect(themes).toEqual(['default', 'dark']);
    });
  });

  describe('failures', () => {
    it('reports a failing component and keeps its Angular content', async () => {
      const handleError = vi.fn();
      function Boom(): ReactNode {
        throw new Error('boom');
      }
      @Component({ selector: 'test-boom', template: '<ng-content />' })
      class BoomBridge {
        readonly react = injectReactComponent(Boom);
      }
      @Component({
        imports: [BoomBridge, ButtonBridge],
        template: '<test-boom>kept</test-boom><test-button label="fine" />',
      })
      class Host {}

      const fixture = await renderOnServer(Host, [
        { provide: ErrorHandler, useValue: { handleError } },
      ]);
      const el = fixture.nativeElement as HTMLElement;

      expect(handleError).toHaveBeenCalled();
      expect(el.querySelector('test-boom')?.textContent).toBe('kept');
      expect(el.querySelector('test-button button')?.textContent).toBe('fine');
    });

    it('survives a throwing root provider: every host keeps its Angular content', async () => {
      const handleError = vi.fn();
      function BadProvider(): ReactNode {
        throw new Error('provider');
      }
      const fixture = await renderOnServer(SingleHost, [
        { provide: ErrorHandler, useValue: { handleError } },
        provideReactInterop(withReactProviders(reactProvider(BadProvider))),
      ]);
      expect(handleError).toHaveBeenCalled();
      expect(
        (fixture.nativeElement as HTMLElement).querySelector('test-button')?.textContent,
      ).toContain('content');
    });
  });
});
