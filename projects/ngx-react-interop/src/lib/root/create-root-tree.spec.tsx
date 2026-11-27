import { EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/react';
import {
  ɵPortalRegistry as PortalRegistry,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { createContext, use, StrictMode, type ReactNode } from 'react';
import { createRootTree } from './create-root-tree';
import { provideReactInterop, withReactProviders, withStrictMode } from './provide-react-interop';
import { reactProvider } from './react-provider';

const Theme = createContext('none');
function ThemeProvider({ theme, children }: { theme: string; children?: ReactNode }) {
  return <Theme value={theme}>{children}</Theme>;
}
function Probe() {
  return <span>{use(Theme)}</span>;
}

describe('createRootTree', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('wraps the registry entries in the root providers', () => {
    TestBed.configureTestingModule({
      providers: [
        provideReactInterop(withReactProviders(reactProvider(ThemeProvider, { theme: 'dark' }))),
      ],
    });
    const registry = new PortalRegistry<PortalEntry>();
    registry.add({ key: 'a', node: <Probe /> });

    const view = render(<>{createRootTree(TestBed.inject(EnvironmentInjector), registry)}</>);

    expect(view.container.textContent).toBe('dark');
  });

  it('adds StrictMode only when enabled', () => {
    const registry = new PortalRegistry<PortalEntry>();
    TestBed.configureTestingModule({ providers: [provideReactInterop(withStrictMode())] });
    const tree = createRootTree(TestBed.inject(EnvironmentInjector), registry) as { type: unknown };
    expect(tree.type).toBe(StrictMode);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideReactInterop()] });
    const plain = createRootTree(TestBed.inject(EnvironmentInjector), registry) as {
      type: unknown;
    };
    expect(plain.type).not.toBe(StrictMode);
  });
});
