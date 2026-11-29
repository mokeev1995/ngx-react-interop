// snippet-from-file="../../../../showcase/src/examples/tanstack-shell.ts" "tanstack-shell.ts"
// snippet-from-file="../../../../showcase/src/examples/tanstack-app.tsx" "tanstack-app.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmbeddedShowcase } from './embedded-showcase';

/** TanStack Router sub-app inside an Angular route. Runs in the showcase app. */
@Component({
  selector: 'demo-tanstack-router',
  imports: [EmbeddedShowcase],
  template: ` <demo-embedded-showcase demo="tanstack-router" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TanStackRouterDemo {}
