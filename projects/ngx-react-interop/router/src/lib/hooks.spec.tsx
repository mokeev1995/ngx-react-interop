import { ChangeDetectionStrategy, Component, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter, Router, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { act, renderHook } from '@testing-library/react';
import { withInjector } from '../../../test/with-injector';
import {
  useAngularLocation,
  useAngularNavigate,
  useQueryParams,
  useRouteData,
  useRouteParams,
} from './hooks';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

const routes: Routes = [
  { path: '', component: Page },
  { path: 'item/:id', component: Page, data: { title: 'Item' } },
  { path: 'other', component: Page },
];

async function setup(url = '/') {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  const harness = await RouterTestingHarness.create(url);
  return harness;
}

afterEach(() => TestBed.resetTestingModule());

describe('Angular router hooks', () => {
  it('useAngularLocation follows navigation', async () => {
    const harness = await setup('/other');
    const { result } = renderHook(() => useAngularLocation(), { wrapper: withInjector() });
    expect(result.current.pathname).toBe('/other');

    await act(async () => {
      await harness.navigateByUrl('/item/1?x=2');
    });
    expect(result.current).toMatchObject({ pathname: '/item/1', search: '?x=2' });
  });

  it('useAngularNavigate navigates through Angular (guards, state, replace)', async () => {
    const harness = await setup();
    const { result } = renderHook(() => useAngularNavigate(), { wrapper: withInjector() });
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigateByUrl');

    await act(async () => {
      await result.current('/other', { state: { a: 1 }, replace: true });
    });
    expect(router.url).toBe('/other');
    expect(spy).toHaveBeenCalledWith('/other', { state: { a: 1 }, replaceUrl: true });
    expect(harness).toBeTruthy();
  });

  it('useAngularNavigate returns a stable function', async () => {
    await setup();
    const { result, rerender } = renderHook(() => useAngularNavigate(), {
      wrapper: withInjector(),
    });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  describe('route hooks read the closest ActivatedRoute of the injector', () => {
    async function renderInRoute<T>(url: string, hook: () => T) {
      const harness = await setup(url);
      const route = harness.routeDebugElement?.injector as Injector;
      const rendered = renderHook(hook, { wrapper: withInjector(route) });
      return { harness, ...rendered };
    }

    it('useRouteParams', async () => {
      const { result, harness } = await renderInRoute('/item/42', () => useRouteParams());
      expect(result.current).toEqual({ id: '42' });
      expect(harness).toBeTruthy();
    });

    it('useQueryParams', async () => {
      const { result } = await renderInRoute('/item/1?tab=a&tab=b&q=x', () => useQueryParams());
      expect(result.current).toEqual({ tab: ['a', 'b'], q: 'x' });
    });

    it('useRouteData', async () => {
      const { result } = await renderInRoute('/item/1', () => useRouteData());
      expect(result.current).toEqual({ title: 'Item' });
    });

    it('updates when the route changes', async () => {
      const { result, harness } = await renderInRoute('/item/1?q=a', () => useQueryParams());
      await act(async () => {
        await harness.navigateByUrl('/item/1?q=b');
      });
      expect(result.current).toEqual({ q: 'b' });
    });
  });
});
