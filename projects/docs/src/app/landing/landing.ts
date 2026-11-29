import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

/**
 * Страница выбора языка. В браузере сразу уводит на язык браузера; пререндеренный `/index.html`
 * остаётся осмысленной страницей с двумя ссылками.
 */
@Component({
  selector: 'docs-landing',
  imports: [RouterLink],
  template: `
    <main>
      <h1>ngx-react-interop</h1>
      <p>Use React components (for example MUI) in zoneless, signal-based Angular applications.</p>
      <p>
        Используйте React-компоненты (например, MUI) в zoneless-приложениях Angular на сигналах.
      </p>
      <nav>
        <a routerLink="/en/introduction">English</a>
        <a routerLink="/ru/introduction">Русский</a>
      </nav>
    </main>
  `,
  styles: `
    main {
      max-width: 40rem;
      margin: 4rem auto;
      padding: 0 1rem;
    }
    nav {
      display: flex;
      gap: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Landing {
  constructor() {
    const router = inject(Router);
    afterNextRender(() => {
      const ru = navigator.language.toLowerCase().startsWith('ru');
      void router.navigateByUrl(ru ? '/ru/introduction' : '/en/introduction', {
        replaceUrl: true,
      });
    });
  }
}
