import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withPreloading } from '@angular/router';
import {
  NG_DOC_DEFAULT_PAGE_PROCESSORS,
  NG_DOC_DEFAULT_PAGE_SKELETON,
  NgDocDefaultSearchEngine,
  NgDocPreloadingStrategy,
  provideMainPageProcessor,
  provideNgDocApp,
  provideNgDocTitle,
  providePageSkeleton,
  provideSearchEngine,
} from '@ng-doc/app';
import { NG_DOC_ROUTING, provideNgDocContext } from '@ng-doc/generated';
import { routes } from './app.routes';
import { provideLocaleFromUrl, provideRootLocaleRedirect } from './locale-from-url';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { muiProviders } from '@showcase/examples/theme-settings';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      [...routes, ...NG_DOC_ROUTING],
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withPreloading(NgDocPreloadingStrategy),
    ),
    provideLocaleFromUrl(),
    provideRootLocaleRedirect(),
    provideHttpClient(withInterceptorsFromDi()),
    provideNgDocContext(),
    provideNgDocApp({ contentAnchorScrolling: true, contentScrollPositionRestoration: 'enabled' }),
    provideSearchEngine(NgDocDefaultSearchEngine),
    providePageSkeleton(NG_DOC_DEFAULT_PAGE_SKELETON),
    provideMainPageProcessor(NG_DOC_DEFAULT_PAGE_PROCESSORS),
    provideNgDocTitle(({ page, title }) => (page ? `${page} · ngx-react-interop` : title)),
    // One shared React tree for every demo of the site; StrictMode checks them all (ADR 0014).
    provideReactInterop(muiProviders, withStrictMode()),
  ],
};
