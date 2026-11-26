import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { RouterLink, RouterOutlet, type Routes } from '@angular/router';
import { provideReactScope, reactProvider } from 'ngx-react-interop';
import { MuiButton } from '../bridges/mui/button';

@Component({
  selector: 'app-home-page',
  imports: [MuiButton],
  template: `<h3>Home</h3>
    <mui-button variant="contained">Home action</mui-button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {}

/** The admin area (lazy) gets a purple MUI theme from its route providers. */
export const routes: Routes = [
  { path: '', component: HomePage },
  {
    path: 'admin',
    loadComponent: () => import('./admin-page'),
    providers: [
      provideReactScope(
        reactProvider(ThemeProvider, {
          theme: createTheme({ palette: { primary: { main: '#7b1fa2' } } }),
        }),
      ),
    ],
  },
];

/** Navigation between a plain route and a route with a React scope. */
@Component({
  selector: 'app-route-scopes',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav><a routerLink="/">Home</a> · <a routerLink="/admin">Admin</a></nav>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteScopes {}
