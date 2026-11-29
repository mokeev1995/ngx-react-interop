import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { withNgDocContentReady } from '@ng-doc/app';
import { App } from './app/app';
import { config } from './app/app.config.server';

const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, config, context);

export default withNgDocContentReady(bootstrap);
