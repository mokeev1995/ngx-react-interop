import { Directive, input } from '@angular/core';
import { contributeReactProps } from 'ngx-react-interop';

/** Adds MUI's `loading` prop to any bridged MUI button, without changing the bridge. */
@Directive({ selector: 'mui-button[muiBusy]' })
export class MuiBusy {
  readonly muiBusy = input(false);

  constructor() {
    contributeReactProps(() => ({ loading: this.muiBusy() }));
  }
}
