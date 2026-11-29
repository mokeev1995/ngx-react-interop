/**
 * Режим MUI для темы сайта. Тема ng-doc — атрибут `data-theme` на `<html>`: `dark`, `auto` (следует
 * за системой), нет атрибута (светлая) или id незнакомой темы (считается светлой).
 */
export function muiModeFor(theme: string | null, systemPrefersDark: boolean): 'light' | 'dark' {
  return theme === 'dark' || (theme === 'auto' && systemPrefersDark) ? 'dark' : 'light';
}
