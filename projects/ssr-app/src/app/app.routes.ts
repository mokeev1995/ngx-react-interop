import { Routes } from '@angular/router';
import { Deferred } from './deferred';
import { FormsPage } from './forms-page';
import { ProductPage } from './product-page';
import { SsrDemo } from './ssr-demo';

export const routes: Routes = [
  { path: '', component: SsrDemo },
  { path: 'prerendered', component: SsrDemo },
  { path: 'client', component: SsrDemo },
  { path: 'deferred', component: Deferred },
  { path: 'products/:id', component: ProductPage },
  { path: 'items/:id', component: ProductPage },
  { path: 'forms', component: FormsPage },
];
