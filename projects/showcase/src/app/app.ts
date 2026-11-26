import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Showcase shell: real-URL playground for library scenarios (routing in particular). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <h1>ngx-react-interop showcase</h1>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
