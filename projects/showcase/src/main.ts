import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { EMBEDDED_SHELL, EmbeddedDemo, embeddedDemos } from './app/embedded-demo';
import { muiProviders } from './examples/theme-settings';
import { locale, locales, type LocaleId } from './i18n/locale';

const params = new URLSearchParams(location.search);
const demo = embeddedDemos[params.get('demo') ?? ''];

if (demo) {
  // Embedded in the documentation: `/?demo=<id>&lang=<en|ru>`. Hash routing keeps a reload on the demo.
  const lang = params.get('lang') ?? '';
  if (lang in locales) locale.set(lang as LocaleId);
  bootstrapApplication(EmbeddedDemo, {
    providers: [
      provideBrowserGlobalErrorListeners(),
      { provide: EMBEDDED_SHELL, useValue: demo.shell },
      provideReactInterop(muiProviders, withStrictMode()),
      provideRouter(demo.routes, withHashLocation()),
    ],
  }).catch((err) => console.error(err));
} else {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
}
