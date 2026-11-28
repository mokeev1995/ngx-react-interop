import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  PLATFORM_ID,
  input,
  model,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { APP_BASE_HREF } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { Route, Routes } from 'react-router';
import { injectReactComponent, provideReactInterop, withReactProviders } from 'ngx-react-interop';
import { formErrorProps } from 'ngx-react-interop/forms';
import {
  AngularLink,
  useAngularLocation,
  useQueryParams,
  useRouteData,
  useRouteParams,
} from 'ngx-react-interop/router';
import { withReactRouter } from 'ngx-react-interop/react-router';
import { createAngularHistory } from 'ngx-react-interop/tanstack-router';
import { ReactServerRendering } from './react-server-rendering';
import { provideReactInteropServer } from './provide-react-interop-server';

function RouteInfo() {
  const location = useAngularLocation();
  const params = useRouteParams();
  const query = useQueryParams();
  const data = useRouteData();
  return (
    <pre>
      {location.pathname}|{location.search}|{String(params['id'])}|{String(query['tab'])}|
      {String(data['kind'])}
    </pre>
  );
}
function Links() {
  return <AngularLink to="/products/3?x=1">link</AngularLink>;
}

@Component({
  selector: 'test-route-info',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RouteInfoBridge {
  readonly react = injectReactComponent(RouteInfo);
}
@Component({
  selector: 'test-links',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinksBridge {
  readonly react = injectReactComponent(Links);
}
@Component({
  imports: [RouteInfoBridge, LinksBridge],
  template: '<test-route-info /><test-links />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Page {}
@Component({
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Shell {}

/** Like `renderOnServer`, but navigates the Angular router to `url` first. */
async function renderRoute(url: string, providers: unknown[] = []) {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' },
      provideReactInteropServer(),
      provideRouter([{ path: 'products/:id', component: Page, data: { kind: 'product' } }]),
      ...(providers as never[]),
    ],
  });
  const fixture = TestBed.createComponent(Shell);
  await TestBed.inject(Router).navigateByUrl(url);
  fixture.detectChanges();
  await TestBed.inject(ReactServerRendering).render();
  return fixture.nativeElement as HTMLElement;
}

afterEach(() => TestBed.resetTestingModule());

describe('server rendering: Angular router', () => {
  it('gives the current URL to the location, params, query and data hooks', async () => {
    const el = await renderRoute('/products/2?tab=a');
    expect(el.querySelector('pre')?.textContent).toBe('/products/2|?tab=a|2|a|product');
  });

  it('renders <AngularLink> with the base href', async () => {
    const el = await renderRoute('/products/2', [{ provide: APP_BASE_HREF, useValue: '/shop' }]);
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/shop/products/3?x=1');
  });
});

describe('server rendering: React Router', () => {
  it('renders the route that matches the Angular URL', async () => {
    function ReactRoutes() {
      return (
        <Routes>
          <Route path="/products/:id" element={<p>react route</p>} />
          <Route path="*" element={<p>not found</p>} />
        </Routes>
      );
    }
    @Component({ selector: 'test-routes', template: '' })
    class RoutesBridge {
      readonly react = injectReactComponent(ReactRoutes);
    }
    @Component({ imports: [RoutesBridge], template: '<test-routes />' })
    class RoutesPage {}
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideReactInteropServer(),
        provideReactInterop(withReactProviders(withReactRouter())),
        provideRouter([{ path: 'products/:id', component: RoutesPage }]),
      ],
    });
    const fixture = TestBed.createComponent(Shell);
    await TestBed.inject(Router).navigateByUrl('/products/7');
    fixture.detectChanges();
    await TestBed.inject(ReactServerRendering).render();
    expect((fixture.nativeElement as HTMLElement).querySelector('p')?.textContent).toBe(
      'react route',
    );
  });
});

describe('server rendering: TanStack Router history', () => {
  it('does not throw without a window (document.defaultView is null)', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideRouter([]),
        { provide: DOCUMENT, useValue: Object.create(document, { defaultView: { value: null } }) },
      ],
    });
    const injector = TestBed.inject(Injector);
    const history = runInInjectionContext(injector, () => createAngularHistory());
    expect(history.location.pathname).toBe('/');
    expect(history.length).toBe(1);
  });
});

describe('server rendering: Signal Forms', () => {
  it('renders the value and the error message of a form-bound bridge', async () => {
    function Field({
      value,
      helperText,
      error,
    }: {
      value?: string;
      helperText?: string;
      error?: boolean;
    }) {
      return (
        <label>
          <input value={value} readOnly />
          <small data-error={String(error)}>{helperText}</small>
        </label>
      );
    }
    @Component({
      selector: 'test-field',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class FieldBridge {
      readonly value = model('');
      readonly touched = input(false);
      readonly errors = input<readonly { kind: string; message?: string }[]>([]);
      readonly react = injectReactComponent(Field, {
        exclude: ['errors', 'touched'],
        props: () =>
          formErrorProps(this.errors(), { touched: false === this.touched() ? undefined : true }),
      });
    }
    @Component({
      imports: [FieldBridge, FormField],
      template: '<test-field [formField]="f.name" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class FormPage {
      private readonly model = signal({ name: '' });
      protected readonly f = form(this.model, (path) => {
        required(path.name, { message: 'Name is required' });
      });
    }
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }, provideReactInteropServer()],
    });
    const fixture = TestBed.createComponent(FormPage);
    fixture.detectChanges();
    await TestBed.inject(ReactServerRendering).render();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('input')?.getAttribute('value')).toBe('');
    expect(el.querySelector('small')?.textContent).toBe('Name is required');
  });
});
