import type { NgDocCategory } from '@ng-doc/core';
import EnglishCategory from '../ng-doc.category';

const GuidesCategory: NgDocCategory = {
  title: 'Guides',
  route: 'guides',
  order: 3,
  expandable: true,
  expanded: true,
  category: EnglishCategory,
};

export default GuidesCategory;
