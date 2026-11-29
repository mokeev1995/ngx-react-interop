import { PlatformLocation } from '@angular/common';
import {
  DestroyRef,
  type EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { locale, type LocaleId } from '@showcase/i18n/locale';

/**
 * Язык из пути. Путь страницы демки — `demo-preview/<язык>/…`, поэтому ищем сегмент в любом месте,
 * а не только первый.
 */
export function localeFromPath(path: string): LocaleId {
  return path.split(/[/?#]/).includes('ru') ? 'ru' : 'en';
}

/**
 * Держит сигнал `locale` showcase в соответствии с URL: примеры и демки берут из него тексты
 * (`t()` / `useT()`). Первое присваивание — до первого рендера, поэтому работает и в пререндере.
 */
export function provideLocaleFromUrl(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    locale.set(localeFromPath(inject(PlatformLocation).pathname));

    const router = inject(Router, { optional: true });
    if (!router) return;
    const subscription = router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) locale.set(localeFromPath(event.urlAfterRedirects));
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  });
}
