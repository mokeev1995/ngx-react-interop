import type { NgDocPage } from '@ng-doc/core';
import RussianCategory from '../ng-doc.category';
import { scenarioPages } from '../../scenario-pages';

const ExamplesRuPage: NgDocPage = {
  title: 'Примеры',
  mdFile: './index.md',
  category: RussianCategory,
  route: 'examples',
  order: 4,
  data: { scenarios: scenarioPages },
};

export default ExamplesRuPage;
