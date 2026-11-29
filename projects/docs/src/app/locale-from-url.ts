import { DOCUMENT, PlatformLocation } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  type EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { locale, type LocaleId } from '@showcase/i18n/locale';
import { preferredLocale, storedLocale } from './locale-preference';

/**
 * Язык из пути или `undefined`, если в пути его нет (`/`, `/api/...`). Путь страницы демки —
 * `demo-preview/<язык>/…`, поэтому ищем сегмент в любом месте, а не только первый.
 */
export function localeInPath(path: string): LocaleId | undefined {
  const segments = path.split(/[/?#]/);
  return segments.includes('ru') ? 'ru' : segments.includes('en') ? 'en' : undefined;
}

/**
 * Держит сигнал `locale` showcase в соответствии с URL: примеры, демки, шапка и сайдбар берут из
 * него язык. Пути без языка (API) оставляют язык как был, поэтому русский читатель не
 * возвращается в английское окружение. Первое присваивание — до первого рендера, поэтому
 * работает и в пререндере; там же в `<html lang>` попадает язык страницы.
 */
export function provideLocaleFromUrl(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const document = inject(DOCUMENT);
    const apply = (id: LocaleId) => {
      locale.set(id);
      document.documentElement.lang = id;
    };
    apply(localeInPath(inject(PlatformLocation).pathname) ?? 'en');

    const router = inject(Router, { optional: true });
    if (!router) return;
    const subscription = router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const id = localeInPath(event.urlAfterRedirects);
        if (id) apply(id);
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  });
}

/**
 * Корень сайта пререндерится английским Introduction. В браузере читателя с сохранённым выбором
 * или русским браузером переводим на русскую версию (по явному выбору — в приоритете).
 */
export function provideRootLocaleRedirect(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const router = inject(Router);
    const pathname = inject(PlatformLocation).pathname;
    const base = inject(PlatformLocation).getBaseHrefFromDOM();
    const isRoot = pathname.replace(/\/+$/, '') === base.replace(/\/+$/, '');
    if (!isRoot) return;
    afterNextRender(() => {
      const id = preferredLocale(storedLocale(), navigator.languages ?? [navigator.language]);
      if (id !== 'en') void router.navigateByUrl(`/${id}/introduction`, { replaceUrl: true });
    });
  });
}
