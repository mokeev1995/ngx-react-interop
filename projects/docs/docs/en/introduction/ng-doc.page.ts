import type { NgDocPage } from '@ng-doc/core';
import EnglishCategory from '../ng-doc.category';

const IntroductionPage: NgDocPage = {
  title: 'Introduction',
  mdFile: './index.md',
  category: EnglishCategory,
  route: 'introduction',
  order: 1,
};

export default IntroductionPage;
