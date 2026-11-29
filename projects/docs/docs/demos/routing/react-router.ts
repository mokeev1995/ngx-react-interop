// snippet-from-file="../../../../showcase/src/examples/catalog-shell.ts" "catalog-shell.ts"
// snippet-from-file="../../../../showcase/src/examples/catalog-app.tsx" "catalog-app.tsx"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmbeddedShowcase } from './embedded-showcase';

/** React Router sub-app inside an Angular route. Runs in the showcase app. */
@Component({
  selector: 'demo-react-router',
  imports: [EmbeddedShowcase],
  template: ` <demo-embedded-showcase demo="react-router" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReactRouterDemo {}
