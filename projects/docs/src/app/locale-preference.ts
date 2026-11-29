import type { LocaleId } from '@showcase/i18n/locale';

const SUPPORTED: readonly LocaleId[] = ['en', 'ru'];
const STORAGE_KEY = 'docs-locale';

const isSupported = (value: string | null | undefined): value is LocaleId =>
  SUPPORTED.includes(value as LocaleId);

/**
 * Язык по умолчанию для читателя: сохранённый выбор, затем первый поддерживаемый язык браузера,
 * иначе английский.
 */
export function preferredLocale(stored: string | null, languages: readonly string[]): LocaleId {
  if (isSupported(stored)) return stored;
  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0];
    if (isSupported(base)) return base;
  }
  return 'en';
}

/** Сохранённый выбор языка; `null` на сервере, в приватном режиме и пока выбора не было. */
export function storedLocale(): string | null {
  try {
    return globalThis.localStorage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/** Запоминает явный выбор языка читателем. */
export function rememberLocale(id: LocaleId): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, id);
  } catch {
    // Хранилище недоступно — выбор просто не запоминается.
  }
}
