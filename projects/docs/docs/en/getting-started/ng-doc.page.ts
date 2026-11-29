import type { NgDocPage } from '@ng-doc/core';
import EnglishCategory from '../ng-doc.category';
import { ButtonDemo } from '../../demos/bridges/button';

const GettingStartedPage: NgDocPage = {
  title: 'Getting started',
  mdFile: './index.md',
  category: EnglishCategory,
  route: 'getting-started',
  order: 2,
  demos: { ButtonDemo },
};

export default GettingStartedPage;
