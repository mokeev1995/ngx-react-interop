import { describe, expect, it } from 'vitest';
import { preferredLocale } from '../src/app/locale-preference';

describe('preferredLocale', () => {
  it('prefers the stored choice over the browser language', () => {
    expect(preferredLocale('en', ['ru-RU'])).toBe('en');
    expect(preferredLocale('ru', ['en-US'])).toBe('ru');
  });

  it('falls back to the first supported browser language', () => {
    expect(preferredLocale(null, ['de', 'ru-RU'])).toBe('ru');
    expect(preferredLocale(null, ['en-GB'])).toBe('en');
  });

  it('ignores an unknown stored value and unsupported languages', () => {
    expect(preferredLocale('xx', ['ru'])).toBe('ru');
    expect(preferredLocale(null, ['de', 'fr'])).toBe('en');
    expect(preferredLocale(null, [])).toBe('en');
  });
});
