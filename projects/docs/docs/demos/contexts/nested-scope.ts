// snippet-from-file="../../../../showcase/src/examples/themed-section.ts" "themed-section.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ThemedSection } from '@showcase/examples/themed-section';

/** `<react-scope [providers]>` gives the bridges inside it their own theme over the app theme. */
@Component({
  selector: 'demo-nested-scope',
  imports: [ThemedSection],
  template: ` <app-themed-section mode="dark" accent="#ff9800" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestedScopeDemo {}
