import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideReactInteropServer } from 'ngx-react-interop/server';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

/** Short, so the `/slow` page (which never resolves in time) is cheap to test. */
export const SERVER_TIMEOUT = 1500;

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    provideReactInteropServer({ timeout: SERVER_TIMEOUT }),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
