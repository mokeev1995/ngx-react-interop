import { type ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/ssr';
import { provideReactInteropServer } from 'ngx-react-interop/server';
import { appConfig } from './app.config';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(), provideReactInteropServer({ timeout: 5000 })],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
