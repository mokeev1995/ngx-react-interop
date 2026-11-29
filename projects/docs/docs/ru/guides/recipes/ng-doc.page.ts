import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';

const RecipesRuPage: NgDocPage = {
  title: 'Рецепты',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'recipes',
  order: 11,
};

export default RecipesRuPage;
