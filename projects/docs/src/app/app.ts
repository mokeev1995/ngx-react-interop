import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import {
  NgDocNavbarComponent,
  NgDocRootComponent,
  NgDocSidebarComponent,
  NgDocThemeToggleComponent,
} from '@ng-doc/app';
import {
  NgDocCustomNavbarDirective,
  NgDocCustomSidebarDirective,
} from '@ng-doc/app/components/root';
import { locale } from '@showcase/i18n/locale';
import { chromeTexts } from './chrome-texts';
import { GithubLink } from './github-link';
import { LanguageSwitcher } from './language-switcher';
import { LocaleScope } from './locale-scope';

/**
 * Шапка и сайдбар живут в `LocaleScope`: ng-doc читает навигацию и тексты один раз, поэтому при
 * смене языка они пересоздаются в инжекторе нового языка.
 */
@Component({
  selector: 'docs-root',
  imports: [
    RouterLink,
    RouterOutlet,
    NgDocRootComponent,
    NgDocCustomNavbarDirective,
    NgDocCustomSidebarDirective,
    NgDocNavbarComponent,
    NgDocSidebarComponent,
    NgDocThemeToggleComponent,
    LanguageSwitcher,
    GithubLink,
    LocaleScope,
  ],
  template: `
    <ng-doc-root>
      <docs-locale-scope ngDocCustomNavbar [content]="navbar" />
      <docs-locale-scope ngDocCustomSidebar [content]="sidebar" />
      <router-outlet />
    </ng-doc-root>

    <ng-template #navbar>
      <ng-doc-navbar>
        <a ngDocNavbarLeft [routerLink]="home()" [attr.aria-label]="chrome().home"
          >ngx-react-interop</a
        >
        <docs-language-switcher ngDocNavbarRight />
        <ng-doc-theme-toggle ngDocNavbarRight />
        <docs-github-link ngDocNavbarRight />
      </ng-doc-navbar>
    </ng-template>
    <ng-template #sidebar><ng-doc-sidebar /></ng-template>
  `,
  styles: `
    a[ngDocNavbarLeft] {
      color: inherit;
      font-weight: 600;
      text-decoration: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly chrome = chromeTexts;
  protected readonly home = computed(() => ['/', locale(), 'introduction']);
}
