import type { Routes } from '@angular/router';

/**
 * Корень и голые языковые пути ведут на Introduction. Маршруты стоят перед `NG_DOC_ROUTING`,
 * поэтому перекрывают его редирект `/en` → `/en/examples`. Строковый `redirectTo` попадает в
 * пререндер: `index.html` остаётся реальной страницей.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/en/introduction' },
  { path: 'en', pathMatch: 'full', redirectTo: '/en/introduction' },
  { path: 'ru', pathMatch: 'full', redirectTo: '/ru/introduction' },
];
