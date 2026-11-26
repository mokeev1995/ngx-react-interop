import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { Location } from '@angular/common';
import { provideRouter, Router, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AngularLocationSource } from './angular-location-source';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

let allow = true;
const routes: Routes = [
  { path: '', component: Page },
  { path: 'a', component: Page },
  { path: 'b/:id', component: Page },
  { path: 'guarded', component: Page, canActivate: [() => allow] },
];

async function setup() {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  const harness = await RouterTestingHarness.create();
  // Starts listening to history events (back/forward), like a bootstrapped app.
  TestBed.inject(Router).initialNavigation();
  return { harness, source: TestBed.inject(AngularLocationSource), router: TestBed.inject(Router) };
}

/** History navigation is asynchronous: let the router finish it. */
async function settle() {
  await new Promise((resolve) => setTimeout(resolve));
}

afterEach(() => {
  allow = true;
  TestBed.resetTestingModule();
});

describe('AngularLocationSource', () => {
  it('exposes the current URL as pathname, search and hash', async () => {
    const { harness, source } = await setup();
    await harness.navigateByUrl('/b/7?tab=x&y=1#top');
    expect(source.location()).toMatchObject({
      pathname: '/b/7',
      search: '?tab=x&y=1',
      hash: '#top',
    });
  });

  it('updates on NavigationEnd, not on navigation start', async () => {
    const { harness, source } = await setup();
    allow = false;
    await harness.navigateByUrl('/guarded');
    expect(source.location().pathname).toBe('/');
    allow = true;
    await harness.navigateByUrl('/guarded');
    expect(source.location().pathname).toBe('/guarded');
  });

  it('navigates through the Angular router, with state and replace', async () => {
    const { source, router } = await setup();
    const spy = vi.spyOn(router, 'navigateByUrl');
    await source.navigate('/a?x=1', { state: { from: 'react' } });
    expect(source.location()).toMatchObject({ pathname: '/a', search: '?x=1' });
    expect(source.location().state).toEqual(expect.objectContaining({ from: 'react' }));
    expect(spy).toHaveBeenCalledWith('/a?x=1', { state: { from: 'react' }, replaceUrl: false });

    await source.navigate('/', { replace: true });
    expect(spy).toHaveBeenLastCalledWith('/', { state: undefined, replaceUrl: true });
  });

  it('resolves false when a guard cancels the navigation, leaving the location unchanged', async () => {
    const { source } = await setup();
    allow = false;
    expect(await source.navigate('/guarded')).toBe(false);
    expect(source.location().pathname).toBe('/');
  });

  it('goes back and forward through the browser history', async () => {
    const { harness, source } = await setup();
    await harness.navigateByUrl('/a');
    await harness.navigateByUrl('/b/1');
    TestBed.inject(Location).back();
    await settle();
    expect(source.location().pathname).toBe('/a');
    source.go(1);
    await settle();
    expect(source.location().pathname).toBe('/b/1');
  });

  it('creates hrefs that include the base href', async () => {
    const { source } = await setup();
    expect(source.createHref('/a?x=1')).toBe('/a?x=1');
  });
});
