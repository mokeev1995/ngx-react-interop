import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StrictMode, type ReactNode } from 'react';
import { InjectorContext } from '../react/src/lib/injector-context';

/** Test wrapper: StrictMode plus an injector (TestBed's root injector unless given). */
export function withInjector(injector?: Injector) {
  return function Wrapper({ children }: { children?: ReactNode }) {
    return (
      <StrictMode>
        <InjectorContext value={injector ?? TestBed.inject(Injector)}>{children}</InjectorContext>
      </StrictMode>
    );
  };
}
