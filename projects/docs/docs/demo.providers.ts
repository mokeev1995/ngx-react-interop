import { ErrorHandler } from '@angular/core';
import type { NgDocDemoProviders } from '@ng-doc/core';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { ErrorLog } from '@showcase/examples/error-log';
import { muiProviders } from '@showcase/examples/theme-settings';

const providers: NgDocDemoProviders = [
  provideReactInterop(muiProviders, withStrictMode()),
  { provide: ErrorHandler, useExisting: ErrorLog },
];

export default providers;
