import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  Link,
  Route,
  Routes as ReactRoutes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router';
import { withInjector } from '../../../test/with-injector';
import { AngularRouter } from './angular-router';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Shell {}

let allow = true;
const routes: Routes = [
  { path: '', component: Shell },
  { path: 'shop', component: Shell, children: [{ path: '**', component: Shell }] },
  { path: 'guarded', component: Shell, canActivate: [() => allow] },
  { path: '**', component: Shell },
];

function Item() {
  const { id } = useParams();
  const location = useLocation();
  return (
    <p>
      item {id} {JSON.stringify(location.state)}
    </p>
  );
}
function Nav() {
  const navigate = useNavigate();
  return <button onClick={() => void navigate('/item/9', { state: { via: 'hook' } })}>hook</button>;
}

function App({ basename }: { basename?: string }) {
  return (
    <AngularRouter basename={basename}>
      <Link to="/item/1">to item</Link>
      <Link to="/guarded">to guarded</Link>
      <Nav />
      <ReactRoutes>
        <Route path="/" element={<p>home</p>} />
        <Route path="/item/:id" element={<Item />} />
        <Route path="/guarded" element={<p>guarded page</p>} />
        <Route path="*" element={<p>not found</p>} />
      </ReactRoutes>
    </AngularRouter>
  );
}

async function setup(url = '/', basename?: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  const harness = await RouterTestingHarness.create(url);
  TestBed.inject(Router).initialNavigation();
  render(<App basename={basename} />, { wrapper: withInjector() });
  return harness;
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve)));

afterEach(() => {
  allow = true;
  TestBed.resetTestingModule();
});

describe('AngularRouter (React Router on top of the Angular Router)', () => {
  it('renders the route matching the Angular URL', async () => {
    await setup('/item/5');
    expect(screen.getByText(/item 5/)).toBeTruthy();
  });

  it('follows Angular navigation', async () => {
    const harness = await setup('/');
    expect(screen.getByText('home')).toBeTruthy();
    await act(async () => {
      await harness.navigateByUrl('/item/2');
    });
    expect(screen.getByText(/item 2/)).toBeTruthy();
  });

  it('<Link> navigates through the Angular router and updates the Angular URL', async () => {
    await setup('/');
    fireEvent.click(screen.getByText('to item'));
    await settle();
    expect(TestBed.inject(Router).url).toBe('/item/1');
    expect(screen.getByText(/item 1/)).toBeTruthy();
  });

  it('useNavigate passes state', async () => {
    await setup('/');
    fireEvent.click(screen.getByText('hook'));
    await settle();
    expect(screen.getByText(/item 9/).textContent).toContain('"via":"hook"');
  });

  it('keeps the old page when an Angular guard cancels the navigation', async () => {
    await setup('/');
    allow = false;
    fireEvent.click(screen.getByText('to guarded'));
    await settle();
    expect(screen.getByText('home')).toBeTruthy();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('follows back and forward', async () => {
    const harness = await setup('/');
    await act(async () => {
      await harness.navigateByUrl('/item/3');
    });
    TestBed.inject(Location).back();
    expect(await screen.findByText('home')).toBeTruthy();
  });

  it('supports a basename for sub-apps mounted on an Angular route', async () => {
    const harness = await setup('/shop/item/4', '/shop');
    expect(screen.getByText(/item 4/)).toBeTruthy();
    fireEvent.click(screen.getByText('to item'));
    await settle();
    expect(TestBed.inject(Router).url).toBe('/shop/item/1');
    expect(harness).toBeTruthy();
  });

  it('renders links with hrefs', async () => {
    await setup('/');
    expect(screen.getByText('to item').getAttribute('href')).toBe('/item/1');
  });
});
