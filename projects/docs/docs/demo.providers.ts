import { ErrorHandler } from '@angular/core';
import type { NgDocDemoProviders } from '@ng-doc/core';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { ErrorLog } from '@showcase/examples/error-log';
import { docsMuiProviders } from '../src/app/docs-mui';

const providers: NgDocDemoProviders = [
  provideReactInterop(docsMuiProviders, withStrictMode()),
  { provide: ErrorHandler, useExisting: ErrorLog },
];

export default providers;
