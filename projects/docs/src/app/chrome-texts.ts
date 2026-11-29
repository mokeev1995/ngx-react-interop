import { computed } from '@angular/core';
import { locale, type LocaleId } from '@showcase/i18n/locale';

/** Тексты шапки docs-сайта, которых нет ни в ng-doc, ни в showcase. */
const texts: Record<LocaleId, { language: string; github: string; home: string }> = {
  en: { language: 'Language', github: 'GitHub repository', home: 'ngx-react-interop home' },
  ru: { language: 'Язык', github: 'Репозиторий на GitHub', home: 'ngx-react-interop: главная' },
};

/** Тексты шапки на текущем языке; следует за сигналом `locale`. */
export const chromeTexts = computed(() => texts[locale()]);
