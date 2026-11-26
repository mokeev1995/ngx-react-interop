import { TestBed } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter, Router } from '@angular/router';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { withInjector } from '../../../test/with-injector';
import { AngularLink } from './angular-link';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Page },
        { path: 'a', component: Page },
      ]),
      provideLocationMocks(),
    ],
  });
  const router = TestBed.inject(Router);
  const spy = vi.spyOn(router, 'navigateByUrl');
  const Wrapper = withInjector();
  return { router, spy, Wrapper };
}

afterEach(() => TestBed.resetTestingModule());

describe('AngularLink', () => {
  it('renders an anchor with the href', () => {
    const { Wrapper } = setup();
    render(<AngularLink to="/a?x=1">Go</AngularLink>, { wrapper: Wrapper });
    expect(screen.getByRole('link', { name: 'Go' }).getAttribute('href')).toBe('/a?x=1');
  });

  it('navigates through Angular on a plain click and prevents the page load', async () => {
    const { spy, Wrapper } = setup();
    render(<AngularLink to="/a">Go</AngularLink>, { wrapper: Wrapper });
    const notPrevented = fireEvent.click(screen.getByRole('link'));
    await act(async () => undefined);
    expect(notPrevented).toBe(false);
    expect(spy).toHaveBeenCalledWith('/a', { state: undefined, replaceUrl: false });
  });

  it('supports replace and state', async () => {
    const { spy, Wrapper } = setup();
    render(
      <AngularLink to="/a" replace state={{ k: 1 }}>
        Go
      </AngularLink>,
      { wrapper: Wrapper },
    );
    fireEvent.click(screen.getByRole('link'));
    await act(async () => undefined);
    expect(spy).toHaveBeenCalledWith('/a', { state: { k: 1 }, replaceUrl: true });
  });

  it.each([
    ['ctrl', { ctrlKey: true }],
    ['meta', { metaKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle button', { button: 1 }],
  ])('does not intercept %s-clicks', (_name, init) => {
    const { spy, Wrapper } = setup();
    render(<AngularLink to="/a">Go</AngularLink>, { wrapper: Wrapper });
    const notPrevented = fireEvent.click(screen.getByRole('link'), init);
    expect(notPrevented).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });

  it('does not intercept target=_blank or already prevented clicks', () => {
    const { spy, Wrapper } = setup();
    render(
      <>
        <AngularLink to="/a" target="_blank">
          Blank
        </AngularLink>
        <AngularLink to="/a" onClick={(e) => e.preventDefault()}>
          Own
        </AngularLink>
      </>,
      { wrapper: Wrapper },
    );
    fireEvent.click(screen.getByRole('link', { name: 'Blank' }));
    fireEvent.click(screen.getByRole('link', { name: 'Own' }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('forwards the ref and other anchor props', () => {
    const { Wrapper } = setup();
    let node: HTMLAnchorElement | null = null;
    render(
      <AngularLink to="/a" className="x" ref={(el) => void (node = el)}>
        Go
      </AngularLink>,
      { wrapper: Wrapper },
    );
    expect(node).toBe(screen.getByRole('link'));
    expect(node).toHaveProperty('className', 'x');
  });
});
