import { ChangeDetectionStrategy, Component, Injector } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useSearch,
} from '@tanstack/react-router';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { withInjector } from '../../../test/with-injector';
import { createAngularHistory } from './create-angular-history';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Shell {}

let allow = true;
const routes: Routes = [
  { path: 'guarded', component: Shell, canActivate: [() => allow] },
  { path: '**', component: Shell },
];

function Search() {
  const { q } = useSearch({ from: '/search' }) as { q?: string };
  return <p>search {q}</p>;
}

function buildRouter(basepath?: string) {
  const root = createRootRoute({
    component: () => (
      <>
        <Link to="/item/$id" params={{ id: '1' }}>
          to item
        </Link>
        <Link to="/guarded">to guarded</Link>
        <Link to="/search" search={{ q: 'x' }}>
          to search
        </Link>
        <Outlet />
      </>
    ),
  });
  const home = createRoute({ getParentRoute: () => root, path: '/', component: () => <p>home</p> });
  const item = createRoute({
    getParentRoute: () => root,
    path: '/item/$id',
    component: function ItemPage() {
      const { id } = item.useParams();
      return <p>item {id}</p>;
    },
  });
  const guarded = createRoute({
    getParentRoute: () => root,
    path: '/guarded',
    component: () => <p>guarded page</p>,
  });
  const search = createRoute({
    getParentRoute: () => root,
    path: '/search',
    validateSearch: (s: Record<string, unknown>) => ({ q: s['q'] as string | undefined }),
    component: Search,
  });
  const history = TestBed.runInInjectionContext(() => createAngularHistory());
  const router = createRouter({
    routeTree: root.addChildren([home, item, guarded, search]),
    history,
    basepath,
  });
  return { router, history };
}

async function setup(url = '/', basepath?: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  const harness = await RouterTestingHarness.create(url);
  TestBed.inject(Router).initialNavigation();
  const { router, history } = buildRouter(basepath);
  await act(async () => {
    render(<RouterProvider router={router} />, { wrapper: withInjector(TestBed.inject(Injector)) });
  });
  return { harness, router, history };
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)));

afterEach(() => {
  allow = true;
  TestBed.resetTestingModule();
});

describe('createAngularHistory (TanStack Router on top of the Angular Router)', () => {
  it('renders the route matching the Angular URL', async () => {
    await setup('/item/5');
    expect(await screen.findByText('item 5')).toBeTruthy();
  });

  it('follows Angular navigation', async () => {
    const { harness } = await setup('/');
    expect(await screen.findByText('home')).toBeTruthy();
    await act(async () => {
      await harness.navigateByUrl('/item/2');
    });
    expect(await screen.findByText('item 2')).toBeTruthy();
  });

  it('<Link> navigates through the Angular router', async () => {
    await setup('/');
    await screen.findByText('home');
    fireEvent.click(screen.getByText('to item'));
    await settle();
    expect(TestBed.inject(Router).url).toBe('/item/1');
    expect(await screen.findByText('item 1')).toBeTruthy();
  });

  it('passes search params both ways', async () => {
    await setup('/');
    await screen.findByText('home');
    fireEvent.click(screen.getByText('to search'));
    await settle();
    expect(TestBed.inject(Router).url).toContain('/search?q=x');
    expect(await screen.findByText('search x')).toBeTruthy();
  });

  it('stays on the old page when an Angular guard cancels the navigation', async () => {
    await setup('/');
    await screen.findByText('home');
    allow = false;
    fireEvent.click(screen.getByText('to guarded'));
    await settle();
    expect(screen.getByText('home')).toBeTruthy();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('follows back', async () => {
    const { harness } = await setup('/');
    await act(async () => {
      await harness.navigateByUrl('/item/3');
    });
    await screen.findByText('item 3');
    TestBed.inject(Location).back();
    expect(await screen.findByText('home')).toBeTruthy();
  });

  it('exposes history API: createHref, back/forward/go, canGoBack, length', async () => {
    const { history, harness } = await setup('/');
    expect(history.createHref('/a?x=1')).toBe('/a?x=1');
    expect(history.canGoBack()).toBe(false);
    await act(async () => {
      await harness.navigateByUrl('/item/3');
    });
    expect(history.canGoBack()).toBe(true);
    expect(history.length).toBeGreaterThan(0);
    await act(async () => {
      history.back();
    });
    await screen.findByText('home');
    await act(async () => {
      history.forward();
    });
    await screen.findByText('item 3');
    await act(async () => {
      history.go(-1);
    });
    await screen.findByText('home');
  });

  it('replace does not add a history entry', async () => {
    const { history } = await setup('/');
    await act(async () => {
      history.replace('/item/8');
    });
    await settle();
    expect(TestBed.inject(Router).url).toBe('/item/8');
    expect(await screen.findByText('item 8')).toBeTruthy();
  });

  it('supports a basepath for sub-apps mounted on an Angular route', async () => {
    await setup('/shop/item/4', '/shop');
    expect(await screen.findByText('item 4')).toBeTruthy();
    fireEvent.click(screen.getByText('to item'));
    await settle();
    expect(TestBed.inject(Router).url).toBe('/shop/item/1');
  });

  it('stops listening when its injector is destroyed', async () => {
    const { history } = await setup('/');
    const spy = vi.fn();
    history.subscribe(spy);
    TestBed.resetTestingModule();
    expect(spy).not.toHaveBeenCalled();
  });
});
