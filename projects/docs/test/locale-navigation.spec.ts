import { describe, expect, it } from 'vitest';
import { localeNavigation, type NavItem } from '../src/app/locale-navigation';

const tree: NavItem[] = [
  {
    title: 'English',
    route: '/en',
    children: [
      { title: 'Introduction', route: '/en/introduction' },
      {
        title: 'Guides',
        route: '/en/guides',
        children: [{ title: 'Forms', route: '/en/guides/forms' }],
      },
    ],
  },
  {
    title: 'Русский',
    route: '/ru',
    children: [{ title: 'Введение', route: '/ru/introduction' }],
  },
  { title: 'API Reference', route: '/api' },
];

describe('localeNavigation', () => {
  it('returns the pages of the language without its heading node, then the language-free sections', () => {
    expect(localeNavigation(tree, 'en', ['en', 'ru']).map((n) => n.route)).toEqual([
      '/en/introduction',
      '/en/guides',
      '/api',
    ]);
    expect(localeNavigation(tree, 'ru', ['en', 'ru']).map((n) => n.route)).toEqual([
      '/ru/introduction',
      '/api',
    ]);
  });

  it('keeps nested children intact', () => {
    expect(localeNavigation(tree, 'en', ['en', 'ru'])[1].children).toHaveLength(1);
  });

  it('returns only the language-free sections for an unknown language', () => {
    expect(localeNavigation(tree, 'de', ['en', 'ru']).map((n) => n.route)).toEqual(['/api']);
  });
});
