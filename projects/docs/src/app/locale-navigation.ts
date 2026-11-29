/** Узел навигации ng-doc (подмножество `NgDocNavigation`, нужное для фильтрации). */
export interface NavItem {
  title: string;
  route: string;
  children?: NavItem[];
}

const firstSegment = (route: string): string => route.split('/').filter(Boolean)[0] ?? '';

/**
 * Навигация одного языка: страницы его корневой категории (без самого заголовка языка) плюс
 * языконезависимые разделы, например API. Деревья других языков отбрасываются.
 */
export function localeNavigation<T extends NavItem>(
  navigation: readonly T[],
  locale: string,
  languages: readonly string[],
): T[] {
  const own = navigation.find((item) => firstSegment(item.route) === locale);
  const shared = navigation.filter((item) => !languages.includes(firstSegment(item.route)));
  return [...((own?.children as T[] | undefined) ?? []), ...shared];
}
