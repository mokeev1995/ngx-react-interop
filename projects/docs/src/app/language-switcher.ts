import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { locales, type LocaleId } from '@showcase/i18n/locale';
import { localeFromPath } from './locale-from-url';

/** Ведёт на зеркальную страницу другого языка: меняется только первый сегмент пути. */
@Component({
  selector: 'docs-language-switcher',
  imports: [RouterLink],
  template: `
    @for (option of options; track option.id) {
      <a
        [routerLink]="target(option.id)"
        [attr.aria-current]="option.id === current() ? 'true' : null"
        >{{ option.label }}</a
      >
    }
  `,
  styles: `
    :host {
      display: flex;
      gap: 8px;
    }
    [aria-current] {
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

  protected readonly options = Object.entries(locales).map(([id, label]) => ({
    id: id as LocaleId,
    label,
  }));
  protected readonly current = computed(() => localeFromPath(this.url()));

  protected target(id: LocaleId): string {
    const url = this.url();
    return /^\/(en|ru)(\/|$)/.test(url) ? url.replace(/^\/(en|ru)/, `/${id}`) : `/${id}`;
  }
}
