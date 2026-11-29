import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';

const TestingPage: NgDocPage = {
  title: 'Testing your bridges',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'testing',
  order: 10,
};

export default TestingPage;
