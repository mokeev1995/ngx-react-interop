import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { RouterProvider } from '@tanstack/react-router';
import { ReactComponentHost } from 'ngx-react-interop';
import { createAngularHistory } from 'ngx-react-interop/tanstack-router';
import { createCatalogRouter } from './tanstack-app';

@Component({
  selector: 'app-tanstack-page',
  imports: [ReactComponentHost],
  template: '<react-component [component]="RouterProvider" [props]="{ router }" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TanstackPage {
  protected readonly RouterProvider = RouterProvider;
  protected readonly router = createCatalogRouter(createAngularHistory(), '/store');
}

@Component({
  selector: 'app-store-start',
  template: '<p>Start page (Angular)</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StoreStart {}

/** Angular owns `store`; the TanStack Router sub-app owns everything below it. */
export const storeRoutes: Routes = [
  { path: '', component: StoreStart },
  { path: 'store', children: [{ path: '**', component: TanstackPage }] },
];

/** Angular shell with a TanStack Router sub-app on a wildcard route. */
@Component({
  selector: 'app-store-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav><a routerLink="/">Start</a> · <a routerLink="/store">Store</a></nav>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreShell {}
