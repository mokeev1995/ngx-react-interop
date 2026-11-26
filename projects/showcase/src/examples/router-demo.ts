import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterOutlet, type Routes } from '@angular/router';
import { ReactComponentHost } from 'ngx-react-interop';
import { NavTabs, ProductCard } from './router-nav';

/** State read by the editor route's `canDeactivate` guard. */
@Injectable({ providedIn: 'root' })
export class EditorState {
  readonly dirty = signal(false);
}

@Component({
  selector: 'app-home-page',
  template: '<p>Home page (Angular)</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HomePage {}

@Component({
  selector: 'app-product-page',
  imports: [ReactComponentHost],
  template: '<react-component [component]="ProductCard" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProductPage {
  protected readonly ProductCard = ProductCard;
}

@Component({
  selector: 'app-editor-page',
  template: '<p>Editor (guarded when dirty)</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class EditorPage {}

export const routerDemoRoutes: Routes = [
  { path: '', component: HomePage },
  { path: 'product/:id', component: ProductPage },
  { path: 'editor', component: EditorPage, canDeactivate: [() => !inject(EditorState).dirty()] },
];

/** MUI tabs (React) navigate Angular routes; `useRouteParams` reads route state in React. */
@Component({
  selector: 'app-router-demo',
  imports: [ReactComponentHost, RouterOutlet],
  template: `
    <react-component [component]="NavTabs" />
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouterDemo {
  /** Unsaved changes: the editor route's guard blocks leaving it. */
  readonly dirty = input(false);
  protected readonly NavTabs = NavTabs;

  constructor() {
    const state = inject(EditorState);
    effect(() => state.dirty.set(this.dirty()));
  }
}
