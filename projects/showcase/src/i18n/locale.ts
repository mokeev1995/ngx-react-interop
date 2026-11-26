import { signal } from '@angular/core';

/** Languages of the showcase; `en` is the default and the one the story tests run in. */
export const locales = { en: 'English', ru: 'Русский' } as const;
export type LocaleId = keyof typeof locales;

/**
 * The language selected in the Storybook toolbar (`storybook-i18n` sets the `locale` global, the
 * preview decorator copies it here). A module-level signal: every story app shares it, and
 * templates that read it through `t()` update without remounting.
 */
export const locale = signal<LocaleId>('en');
