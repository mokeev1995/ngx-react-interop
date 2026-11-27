import { Routes } from '@angular/router';
import { SsrDemo } from './ssr-demo';

export const routes: Routes = [
  { path: '', component: SsrDemo },
  { path: 'prerendered', component: SsrDemo },
  { path: 'client', component: SsrDemo },
];
