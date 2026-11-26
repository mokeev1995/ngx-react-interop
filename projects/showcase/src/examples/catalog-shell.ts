import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { ReactComponentHost } from 'ngx-react-interop';
import { CatalogApp } from './catalog-app';

@Component({
  selector: 'app-catalog-page',
  imports: [ReactComponentHost],
  template: '<react-component [component]="CatalogApp" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CatalogPage {
  protected readonly CatalogApp = CatalogApp;
}

@Component({
  selector: 'app-start-page',
  template: '<p>Start page (Angular)</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StartPage {}

/** Angular owns the top segment; the React Router sub-app owns everything below `catalog`. */
export const catalogRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'catalog', children: [{ path: '**', component: CatalogPage }] },
];

/** Angular shell with a React Router sub-app on a wildcard route. */
@Component({
  selector: 'app-catalog-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav><a routerLink="/">Start</a> · <a routerLink="/catalog">Catalog</a></nav>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogShell {}
