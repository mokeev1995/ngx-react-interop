import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { AngularRouterDemo } from '../../../demos/routing/angular-router';
import { ReactRouterDemo } from '../../../demos/routing/react-router';
import { TanStackRouterDemo } from '../../../demos/routing/tanstack-router';

const RoutingRuPage: NgDocPage = {
  title: 'Роутинг',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'routing',
  order: 7,
  demos: { AngularRouterDemo, ReactRouterDemo, TanStackRouterDemo },
};

export default RoutingRuPage;
