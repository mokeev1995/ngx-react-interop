// snippet-from-file="../../../../showcase/src/examples/server-output.ts" "server-output.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ServerOutput } from '@showcase/examples/server-output';
import prerendered from '../../../../showcase/src/stories/ssr/fixtures/prerendered.html?raw';
import product1 from '../../../../showcase/src/stories/ssr/fixtures/product-1.html?raw';

/** The HTML of a prerendered page: React markup that is there before any JavaScript runs. */
@Component({
  selector: 'demo-server-output',
  imports: [ServerOutput],
  template: `
    <app-server-output [html]="pages[page()]" />
    <select #pick (change)="page.set($any(pick.value))">
      @for (name of names; track name) {
        <option [value]="name" [selected]="name === page()">{{ name }}</option>
      }
    </select>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerOutputDemo {
  protected readonly pages = { prerendered, 'product-1': product1 };
  protected readonly names = Object.keys(this.pages) as ('prerendered' | 'product-1')[];
  protected readonly page = signal<'prerendered' | 'product-1'>('prerendered');
}
