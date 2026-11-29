// snippet-from-file="../../../../showcase/src/examples/router-demo.ts" "router-demo.ts"
// snippet-from-file="../../../../showcase/src/examples/router-nav.tsx" "router-nav.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmbeddedShowcase } from './embedded-showcase';

/** Angular Router owns the URL; React reads it with the router hooks. Runs in the showcase app. */
@Component({
  selector: 'demo-angular-router',
  imports: [EmbeddedShowcase],
  template: ` <demo-embedded-showcase demo="angular-router" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AngularRouterDemo {}
