import { PLATFORM_ID, type EnvironmentProviders, type Provider, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideReactInteropServer } from 'ngx-react-interop/server';
import { ReactServerRendering } from '../server/src/lib/react-server-rendering';

/**
 * Creates `component` as on the server with server rendering on, runs the render pass and returns
 * the fixture. The DOM is jsdom's; the real server DOM is covered by `*.server.spec.ts`.
 */
export async function renderOnServer<T>(
  component: Type<T>,
  providers: (Provider | EnvironmentProviders)[] = [],
  options?: Parameters<typeof provideReactInteropServer>[0],
): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' },
      provideReactInteropServer(options),
      ...providers,
    ],
  });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  await TestBed.inject(ReactServerRendering).render();
  return fixture;
}
