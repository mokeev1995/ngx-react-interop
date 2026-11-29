import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageSwitcher } from './language-switcher';
import {
  NgDocNavbarComponent,
  NgDocRootComponent,
  NgDocSidebarComponent,
  NgDocThemeToggleComponent,
} from '@ng-doc/app';

@Component({
  selector: 'docs-root',
  imports: [
    RouterOutlet,
    NgDocRootComponent,
    NgDocNavbarComponent,
    NgDocSidebarComponent,
    NgDocThemeToggleComponent,
    LanguageSwitcher,
  ],
  template: `
    <ng-doc-root>
      <ng-doc-navbar>
        <span ngDocNavbarLeft>ngx-react-interop</span>
        <docs-language-switcher ngDocNavbarRight />
        <ng-doc-theme-toggle ngDocNavbarRight />
        <a
          ngDocNavbarRight
          href="https://github.com/mokeev1995/ngx-react-interop"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
      </ng-doc-navbar>
      <ng-doc-sidebar />
      <router-outlet />
    </ng-doc-root>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
