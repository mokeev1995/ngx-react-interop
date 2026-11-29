import type { NgDocCategory } from '@ng-doc/core';
import RussianCategory from '../ng-doc.category';

const GuidesCategory: NgDocCategory = {
  title: 'Руководства',
  route: 'guides',
  order: 3,
  expandable: true,
  expanded: true,
  category: RussianCategory,
};

export default GuidesCategory;
