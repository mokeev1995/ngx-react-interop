import type { NgDocPage } from '@ng-doc/core';
import EnglishCategory from '../ng-doc.category';
import { scenarioPages } from '../../scenario-pages';

const ExamplesPage: NgDocPage = {
  title: 'Examples',
  mdFile: './index.md',
  category: EnglishCategory,
  route: 'examples',
  order: 4,
  data: { scenarios: scenarioPages },
};

export default ExamplesPage;
