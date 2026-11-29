import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';

const RecipesPage: NgDocPage = {
  title: 'Recipes',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'recipes',
  order: 11,
};

export default RecipesPage;
