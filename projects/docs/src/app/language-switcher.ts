import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  NgDocButtonIconComponent,
  NgDocDropdownComponent,
  NgDocDropdownHandlerDirective,
  NgDocDropdownOriginDirective,
  NgDocTooltipDirective,
} from '@ng-doc/ui-kit';
import { filter, map } from 'rxjs';
import { locale, locales, type LocaleId } from '@showcase/i18n/locale';
import { chromeTexts } from './chrome-texts';
import { rememberLocale } from './locale-preference';

/**
 * Кнопка-глобус с меню языков. Пункт ведёт на зеркальную страницу другого языка: меняется только
 * первый сегмент пути. Явный выбор запоминается и важнее языка браузера.
 */
@Component({
  selector: 'docs-language-switcher',
  imports: [
    RouterLink,
    NgDocButtonIconComponent,
    NgDocDropdownComponent,
    NgDocDropdownHandlerDirective,
    NgDocDropdownOriginDirective,
    NgDocTooltipDirective,
  ],
  template: `
    <button
      type="button"
      ng-doc-button-icon
      size="large"
      [rounded]="false"
      ngDocDropdownOrigin
      #origin="ngDocDropdownOrigin"
      [ngDocDropdownHandler]="dropdown"
      [ngDocTooltip]="chrome().language"
      [attr.aria-label]="chrome().language"
      aria-haspopup="true"
      [attr.aria-expanded]="opened()"
      (click)="dropdown.toggle()"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path
          d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
        />
      </svg>
    </button>
    <ng-doc-dropdown
      #dropdown
      [origin]="origin"
      [content]="menu"
      [closeIfInnerClick]="true"
      (afterOpen)="opened.set(true)"
      (afterClose)="opened.set(false)"
    />
    <ng-template #menu>
      <ul class="menu" [attr.aria-label]="chrome().language">
        @for (option of options; track option.id) {
          <li>
            <a
              [routerLink]="target(option.id)"
              [attr.lang]="option.id"
              [attr.aria-current]="option.id === current() ? 'true' : null"
              (click)="choose(option.id)"
            >
              {{ option.label }}
            </a>
          </li>
        }
      </ul>
    </ng-template>
  `,
  styles: `
    .menu {
      list-style: none;
      margin: 0;
      padding: 4px;
      min-width: 140px;
    }
    a {
      display: block;
      padding: 6px 12px;
      border-radius: var(--ng-doc-radius-md);
      color: var(--ng-doc-text);
      text-decoration: none;
    }
    a:hover {
      background: var(--ng-doc-hover-background);
    }
    a[aria-current] {
      background: var(--ng-doc-primary-soft);
      color: var(--ng-doc-primary-strong);
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly chrome = chromeTexts;
  protected readonly opened = signal(false);
  protected readonly options = Object.entries(locales).map(([id, label]) => ({
    id: id as LocaleId,
    label,
  }));
  protected readonly current = computed(() => locale());

  protected target(id: LocaleId): string {
    const url = this.url();
    return /^\/(en|ru)(\/|$|\?|#)/.test(url) ? url.replace(/^\/(en|ru)/, `/${id}`) : `/${id}`;
  }

  protected choose(id: LocaleId): void {
    rememberLocale(id);
  }
}
