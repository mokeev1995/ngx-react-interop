import { TestBed } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { StrictMode } from 'react';
import { ɵInjectorContext as InjectorContext } from 'ngx-react-interop/react';
import { Injector } from '@angular/core';
import { withReactRouter } from './with-react-router';

afterEach(() => TestBed.resetTestingModule());

describe('withReactRouter', () => {
  it('is a root provider definition that provides one React Router context', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideLocationMocks()] });
    const definition = withReactRouter({ basename: '/' });
    const Provider = definition.component;
    const props = definition.props();
    render(
      <StrictMode>
        <InjectorContext value={TestBed.inject(Injector)}>
          <Provider {...props}>
            <Routes>
              <Route path="/" element={<p>root route</p>} />
            </Routes>
          </Provider>
        </InjectorContext>
      </StrictMode>,
    );
    expect(screen.getByText('root route')).toBeTruthy();
  });
});
