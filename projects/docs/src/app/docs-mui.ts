import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { reactProvider, withReactProviders } from 'ngx-react-interop';
import { muiModeFor } from './mui-mode';

/**
 * Тема MUI для docs-сайта: режим следует за темой ng-doc (`data-theme` на `<html>`) и за системной
 * темой в режиме `auto`. Наблюдает за атрибутом, а не за сервисом темы: так работает и в
 * изолированных демках, которые живут в своём приложении.
 */
@Injectable({ providedIn: 'root' })
export class DocsMuiTheme {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly attribute = signal(this.root.getAttribute('data-theme'));
  private readonly systemDark = signal(false);

  readonly theme = computed(() =>
    createTheme({
      palette: {
        mode: muiModeFor(this.attribute(), this.systemDark()),
        primary: { main: '#1976d2' },
      },
    }),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(() =>
        this.attribute.set(this.root.getAttribute('data-theme')),
      );
      observer.observe(this.root, { attributes: true, attributeFilter: ['data-theme'] });
      destroyRef.onDestroy(() => observer.disconnect());
    }
    if (typeof matchMedia === 'function') {
      const query = matchMedia('(prefers-color-scheme: dark)');
      this.systemDark.set(query.matches);
      const listener = (event: MediaQueryListEvent) => this.systemDark.set(event.matches);
      query.addEventListener('change', listener);
      destroyRef.onDestroy(() => query.removeEventListener('change', listener));
    }
  }
}

/**
 * Корневые React-провайдеры docs-сайта. Без `CssBaseline`: он красит `body` светлыми цветами MUI и
 * перебивает тёмную тему ng-doc.
 */
export const docsMuiProviders = withReactProviders(
  reactProvider(ThemeProvider, () => ({ theme: inject(DocsMuiTheme).theme() })),
);
