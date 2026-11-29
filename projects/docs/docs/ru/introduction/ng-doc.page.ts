import type { NgDocPage } from '@ng-doc/core';
import RussianCategory from '../ng-doc.category';

const IntroductionRuPage: NgDocPage = {
  title: 'Введение',
  mdFile: './index.md',
  category: RussianCategory,
  route: 'introduction',
  order: 1,
};

export default IntroductionRuPage;
