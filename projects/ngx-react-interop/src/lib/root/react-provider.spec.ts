import { EnvironmentInjector, InjectionToken, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ReactNode } from 'react';
import { reactProvider, resolveReactProviders } from './react-provider';

function ThemeProvider(_: { theme: string; children?: ReactNode }) {
  return null;
}
function NoPropsProvider(_: { children?: ReactNode }) {
  return null;
}

const THEME = new InjectionToken<string>('THEME');

describe('reactProvider / resolveReactProviders', () => {
  const resolve = (defs: Parameters<typeof resolveReactProviders>[0]) =>
    resolveReactProviders(defs, TestBed.inject(EnvironmentInjector));

  it('resolves static props', () => {
    const [resolved] = resolve([reactProvider(ThemeProvider, { theme: 'dark' })]);
    expect(resolved?.component).toBe(ThemeProvider);
    expect(resolved?.props()).toEqual({ theme: 'dark' });
  });

  it('allows omitting props when the provider has no required props', () => {
    const [resolved] = resolve([reactProvider(NoPropsProvider)]);
    expect(resolved?.props()).toEqual({});
  });

  it('runs a props factory in an injection context', () => {
    TestBed.configureTestingModule({ providers: [{ provide: THEME, useValue: 'from-di' }] });
    const [resolved] = resolve([reactProvider(ThemeProvider, () => ({ theme: inject(THEME) }))]);
    expect(resolved?.props()).toEqual({ theme: 'from-di' });
  });

  it('recomputes factory props when signals read by the factory change', () => {
    const mode = signal('light');
    const [resolved] = resolve([reactProvider(ThemeProvider, () => ({ theme: mode() }))]);
    expect(resolved?.props()).toEqual({ theme: 'light' });

    mode.set('dark');

    expect(resolved?.props()).toEqual({ theme: 'dark' });
  });

  it('keeps declaration order', () => {
    const resolved = resolve([
      reactProvider(ThemeProvider, { theme: 'x' }),
      reactProvider(NoPropsProvider),
    ]);
    expect(resolved.map((r) => r.component)).toEqual([ThemeProvider, NoPropsProvider]);
  });
});
