import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideReactInterop, withReactProviders, reactProvider } from 'ngx-react-interop';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import CssBaseline from '@mui/material/CssBaseline';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    provideReactInterop(
      withReactProviders(
        // One Emotion cache per application instance: the default cache is shared by all requests,
        // so only the first response would carry the component styles (ADR 0013, spike S0-5).
        reactProvider(CacheProvider, () => ({ value: createCache({ key: 'css' }) })),
        reactProvider(CssBaseline),
      ),
    ),
  ],
};
