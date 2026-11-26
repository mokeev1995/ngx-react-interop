import { ErrorHandler, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, use, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { flush } from '../../../test/act';
import { provideReactInterop, withReactProviders, withStrictMode } from './provide-react-interop';
import { reactProvider } from './react-provider';
import { ReactRootRenderer } from './react-root-renderer';

const ROOT_SELECTOR = '[data-ngx-react-interop-root]';
const Theme = createContext('default');

function ThemeProvider({ theme, children }: { theme: string; children?: ReactNode }) {
  return <Theme value={theme}>{children}</Theme>;
}
function SuffixProvider({ suffix, children }: { suffix: string; children?: ReactNode }) {
  return <Theme value={`${use(Theme)}${suffix}`}>{children}</Theme>;
}
function ThemeProbe() {
  return <span>theme:{use(Theme)}</span>;
}
function Boom(): ReactNode {
  throw new Error('boom');
}

function createHost(): HTMLElement {
  const host = document.createElement('div');
  document.body.append(host);
  return host;
}

let hosts: HTMLElement[] = [];
function portal(node: ReactNode, key = `k${hosts.length}`) {
  const host = createHost();
  hosts.push(host);
  return { host, entry: { key, node: createPortal(node, host) } };
}

afterEach(() => {
  TestBed.resetTestingModule();
  hosts.forEach((h) => h.remove());
  hosts = [];
});

describe('ReactRootRenderer', () => {
  it('does not create a React root before the first entry is added', () => {
    TestBed.inject(ReactRootRenderer);
    expect(document.querySelector(ROOT_SELECTOR)).toBeNull();
  });

  it('renders an added portal entry into its host element', async () => {
    const { host, entry } = portal(<b>hello</b>);
    TestBed.inject(ReactRootRenderer).add(entry);
    await flush();
    expect(host.innerHTML).toBe('<b>hello</b>');
  });

  it('uses a single root container for all entries', async () => {
    const renderer = TestBed.inject(ReactRootRenderer);
    const first = portal('one');
    const second = portal('two');
    renderer.add(first.entry);
    renderer.add(second.entry);
    await flush();

    expect(document.querySelectorAll(ROOT_SELECTOR)).toHaveLength(1);
    expect(first.host.textContent).toBe('one');
    expect(second.host.textContent).toBe('two');
  });

  it('removes an entry when its disposer is called', async () => {
    const { host, entry } = portal('gone soon');
    const remove = TestBed.inject(ReactRootRenderer).add(entry);
    await flush();

    remove();
    await flush();

    expect(host.textContent).toBe('');
  });

  it('wraps every entry into the root providers, first declared = outermost', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideReactInterop(
          withReactProviders(
            reactProvider(ThemeProvider, { theme: 'dark' }),
            reactProvider(SuffixProvider, { suffix: '+1' }),
          ),
        ),
      ],
    });
    const renderer = TestBed.inject(ReactRootRenderer);
    const a = portal(<ThemeProbe />);
    const b = portal(<ThemeProbe />);
    renderer.add(a.entry);
    renderer.add(b.entry);
    await flush();

    expect(a.host.textContent).toBe('theme:dark+1');
    expect(b.host.textContent).toBe('theme:dark+1');
  });

  it('re-renders consumers when reactive provider props change', async () => {
    const theme = signal('light');
    TestBed.configureTestingModule({
      providers: [
        provideReactInterop(
          withReactProviders(reactProvider(ThemeProvider, () => ({ theme: theme() }))),
        ),
      ],
    });
    const { host, entry } = portal(<ThemeProbe />);
    TestBed.inject(ReactRootRenderer).add(entry);
    await flush();
    expect(host.textContent).toBe('theme:light');

    theme.set('dark');
    await flush();

    expect(host.textContent).toBe('theme:dark');
  });

  it('renders inside StrictMode when withStrictMode() is used', async () => {
    TestBed.configureTestingModule({ providers: [provideReactInterop(withStrictMode())] });
    const mounts = vi.fn();
    function Probe() {
      useEffect(() => mounts(), []);
      return null;
    }
    TestBed.inject(ReactRootRenderer).add(portal(<Probe />).entry);
    await flush();

    expect(mounts).toHaveBeenCalledTimes(2);
  });

  it('isolates render errors per entry and reports them to Angular ErrorHandler', async () => {
    const errorHandler = { handleError: vi.fn() };
    TestBed.configureTestingModule({
      providers: [{ provide: ErrorHandler, useValue: errorHandler }],
    });
    const renderer = TestBed.inject(ReactRootRenderer);
    const broken = portal(<Boom />);
    const healthy = portal('still here');
    renderer.add(broken.entry);
    renderer.add(healthy.entry);
    await flush();

    expect(healthy.host.textContent).toBe('still here');
    expect(errorHandler.handleError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'boom' }),
    );
  });

  it('unmounts React and removes its container when the injector is destroyed', async () => {
    const { host, entry } = portal('mounted');
    TestBed.inject(ReactRootRenderer).add(entry);
    await flush();

    await flushAfter(() => TestBed.resetTestingModule());

    expect(document.querySelector(ROOT_SELECTOR)).toBeNull();
    expect(host.textContent).toBe('');
  });

  it('ignores entries added after destruction', async () => {
    const renderer = TestBed.inject(ReactRootRenderer);
    TestBed.resetTestingModule();

    const { host, entry } = portal('late');
    renderer.add(entry)();
    await Promise.resolve();

    expect(document.querySelector(ROOT_SELECTOR)).toBeNull();
    expect(host.textContent).toBe('');
  });

  it('is a no-op on the server: no root, no errors', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const { entry } = portal('ssr');

    const remove = TestBed.inject(ReactRootRenderer).add(entry);
    remove();

    expect(document.querySelector(ROOT_SELECTOR)).toBeNull();
  });
});

async function flushAfter(action: () => void): Promise<void> {
  const { act } = await import('react');
  await act(async () => action());
}
