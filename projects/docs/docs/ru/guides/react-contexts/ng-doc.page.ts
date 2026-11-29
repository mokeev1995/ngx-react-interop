import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { ErrorHandlingDemo } from '../../../demos/core/error-handling';
import { NestedScopeDemo } from '../../../demos/contexts/nested-scope';
import { RootProvidersDemo } from '../../../demos/contexts/root-providers';
import { RouteScopeDemo } from '../../../demos/contexts/route-scope';
import { StrictModeDemo } from '../../../demos/contexts/strict-mode';

const ReactContextsRuPage: NgDocPage = {
  title: 'React-контексты',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'react-contexts',
  order: 5,
  demos: { ErrorHandlingDemo, NestedScopeDemo, RootProvidersDemo, RouteScopeDemo, StrictModeDemo },
};

export default ReactContextsRuPage;
