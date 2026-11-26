import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  createComponent,
  createEnvironmentInjector,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { createContext, use, type ReactNode } from 'react';
import { flush } from '../../../test/act';
import { injectReactComponent } from '../bridge/inject-react-component';
import { reactProvider } from '../root/react-provider';
import { provideReactScope } from './provide-react-scope';
import { ReactEnvironmentScope } from './react-environment-scope';
import { ReactScope } from './react-scope';

const Locale = createContext('en');

function LocaleProvider({ locale, children }: { locale: string; children?: ReactNode }) {
  return <Locale value={locale}>{children}</Locale>;
}
function RegionProvider({ region, children }: { region: string; children?: ReactNode }) {
  return <Locale value={`${use(Locale)}-${region}`}>{children}</Locale>;
}
function Probe({ name }: { name?: string }) {
  return (
    <b>
      {name}:{use(Locale)}
    </b>
  );
}

@Component({
  selector: 'test-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProbeBridge {
  readonly name = input<string>();
  readonly react = injectReactComponent(Probe);
}

@Component({
  imports: [ProbeBridge],
  template: '<test-probe name="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Page {}

@Component({
  imports: [ProbeBridge, ReactScope],
  template: `<react-scope [providers]="scoped"><test-probe name="element" /></react-scope>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PageWithElementScope {
  readonly scoped = [reactProvider(RegionProvider, { region: 'south' })];
}

const routes: Routes = [
  { path: 'plain', component: Page },
  {
    path: 'de',
    providers: [provideReactScope(reactProvider(LocaleProvider, { locale: 'de' }))],
    children: [
      { path: '', component: Page },
      { path: 'element', component: PageWithElementScope },
      {
        path: 'at',
        providers: [provideReactScope(reactProvider(RegionProvider, { region: 'AT' }))],
        component: Page,
      },
    ],
  },
];

const text = (el: Element) => [...el.querySelectorAll('b')].map((b) => b.textContent);

async function navigate(url: string) {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  await flush();
  return harness;
}

beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
});

afterEach(() => TestBed.resetTestingModule());

describe('provideReactScope', () => {
  it('gives route providers to bridges of that route', async () => {
    const harness = await navigate('/de');
    expect(text(harness.routeNativeElement as Element)).toEqual(['page:de']);
  });

  it('does not affect other routes', async () => {
    const harness = await navigate('/plain');
    expect(text(harness.routeNativeElement as Element)).toEqual(['page:en']);
  });

  it('nests child route scopes inside parent route scopes', async () => {
    const harness = await navigate('/de/at');
    expect(text(harness.routeNativeElement as Element)).toEqual(['page:de-AT']);
  });

  it('nests element scopes inside route scopes', async () => {
    const harness = await navigate('/de/element');
    expect(text(harness.routeNativeElement as Element)).toEqual(['element:de-south']);
  });

  it('switches when navigating between routes', async () => {
    const harness = await navigate('/de');
    await harness.navigateByUrl('/plain');
    await flush();
    expect(text(harness.routeNativeElement as Element)).toEqual(['page:en']);
  });

  it('unmounts when its environment injector is destroyed', async () => {
    const environment = createEnvironmentInjector(
      [provideReactScope(reactProvider(LocaleProvider, { locale: 'fr' }))],
      TestBed.inject(EnvironmentInjector),
    );
    const page = createComponent(Page, { environmentInjector: environment });
    const element = page.location.nativeElement as HTMLElement;
    document.body.append(element);
    TestBed.inject(ApplicationRef).attachView(page.hostView);
    await flush();
    expect(text(element)).toEqual(['page:fr']);
    const scope = environment.get(ReactEnvironmentScope);

    environment.destroy();
    await flush();

    expect(element.querySelector('b')).toBeNull();
    const removeLate = scope.add({ key: 'late', node: 'late' });
    removeLate();
    expect(element.textContent).not.toContain('late');
    page.destroy();
    element.remove();
  });
});
