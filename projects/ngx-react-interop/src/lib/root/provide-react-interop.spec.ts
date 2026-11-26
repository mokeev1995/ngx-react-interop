import { TestBed } from '@angular/core/testing';
import type { ReactNode } from 'react';
import { provideReactInterop, withReactProviders, withStrictMode } from './provide-react-interop';
import { reactProvider } from './react-provider';
import { REACT_ROOT_PROVIDERS, REACT_STRICT_MODE } from './tokens';

function A(_: { children?: ReactNode }) {
  return null;
}
function B(_: { children?: ReactNode }) {
  return null;
}

describe('provideReactInterop', () => {
  it('defaults to no root providers and no StrictMode', () => {
    TestBed.configureTestingModule({ providers: [provideReactInterop()] });
    expect(TestBed.inject(REACT_ROOT_PROVIDERS)).toEqual([]);
    expect(TestBed.inject(REACT_STRICT_MODE)).toBe(false);
  });

  it('collects root providers from withReactProviders in declaration order', () => {
    const a = reactProvider(A);
    const b = reactProvider(B);
    TestBed.configureTestingModule({
      providers: [provideReactInterop(withReactProviders(a), withReactProviders(b))],
    });
    expect(TestBed.inject(REACT_ROOT_PROVIDERS)).toEqual([a, b]);
  });

  it('enables StrictMode with withStrictMode()', () => {
    TestBed.configureTestingModule({ providers: [provideReactInterop(withStrictMode())] });
    expect(TestBed.inject(REACT_STRICT_MODE)).toBe(true);
  });
});
