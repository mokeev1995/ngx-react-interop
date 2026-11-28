import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { injectReactComponent } from 'ngx-react-interop';
import { createElement, use } from 'react';

function Waiting({ data }: { data?: Promise<string> }) {
  return createElement('p', { className: 'slow-result' }, data ? use(data) : 'no data');
}

/** Renders data that never arrives in time: the server gives up after its timeout. */
@Component({
  selector: 'app-waiting',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Waiting1 {
  readonly data = input<Promise<string>>();
  readonly react = injectReactComponent(Waiting);
}

@Component({
  selector: 'app-slow-page',
  imports: [Waiting1],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-waiting [data]="data"><p class="fallback">Loading…</p></app-waiting>',
})
export class SlowPage {
  protected readonly data = new Promise<string>((resolve) =>
    setTimeout(() => resolve('late'), 60_000),
  );
}
