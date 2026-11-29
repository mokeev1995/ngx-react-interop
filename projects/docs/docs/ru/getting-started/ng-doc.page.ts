import type { NgDocPage } from '@ng-doc/core';
import RussianCategory from '../ng-doc.category';
import { ButtonDemo } from '../../demos/bridges/button';

const GettingStartedRuPage: NgDocPage = {
  title: 'Быстрый старт',
  mdFile: './index.md',
  category: RussianCategory,
  route: 'getting-started',
  order: 2,
  demos: { ButtonDemo },
};

export default GettingStartedRuPage;
