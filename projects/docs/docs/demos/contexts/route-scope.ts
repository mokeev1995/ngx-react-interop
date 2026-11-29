// snippet-from-file="../../../../showcase/src/examples/route-scopes.ts" "route-scopes.ts"
// snippet-from-file="../../../../showcase/src/examples/admin-page.ts" "admin-page.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmbeddedShowcase } from '../routing/embedded-showcase';

/** `provideReactScope()` in a (lazy) route providers gives that route bridges React context. Runs in the showcase app. */
@Component({
  selector: 'demo-route-scope',
  imports: [EmbeddedShowcase],
  template: ` <demo-embedded-showcase demo="route-scope" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteScopeDemo {}
