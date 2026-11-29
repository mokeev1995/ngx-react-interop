import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { ServerOutputDemo } from '../../../demos/ssr/server-output';

const ServerRenderingPage: NgDocPage = {
  title: 'Server rendering and prerendering',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'server-rendering',
  order: 8,
  demos: { ServerOutputDemo },
};

export default ServerRenderingPage;
