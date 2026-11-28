import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectReactComponent } from 'ngx-react-interop';
import { MuiButton } from '../../../showcase/src/bridges/mui/button';

function Boom(): never {
  throw new Error('broken on purpose');
}

/** A bridge whose React component throws while rendering. */
@Component({
  selector: 'app-boom',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boom1 {
  readonly react = injectReactComponent(Boom);
}

/** The broken bridge keeps its Angular content; the bridge next to it renders normally. */
@Component({
  selector: 'app-broken-page',
  imports: [Boom1, MuiButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-boom><p class="fallback">Angular content of the broken bridge</p></app-boom>
    <mui-button variant="contained">Still fine</mui-button>
  `,
})
export class BrokenPage {}
