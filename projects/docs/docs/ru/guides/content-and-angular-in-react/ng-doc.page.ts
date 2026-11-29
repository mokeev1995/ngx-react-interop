import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { AngularComponentDemo } from '../../../demos/content/angular-component';
import { ChildrenDemo } from '../../../demos/content/children';
import { DialogDemo } from '../../../demos/content/dialog';
import { NamedSlotsDemo } from '../../../demos/content/named-slots';
import { NestedBridgesDemo } from '../../../demos/content/nested-bridges';
import { OptionTemplatesDemo } from '../../../demos/content/option-templates';
import { RenderPropDemo } from '../../../demos/content/render-prop';

const ContentRuPage: NgDocPage = {
  title: 'Контент и Angular внутри React',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'content-and-angular-in-react',
  order: 3,
  demos: {
    AngularComponentDemo,
    ChildrenDemo,
    DialogDemo,
    NamedSlotsDemo,
    NestedBridgesDemo,
    OptionTemplatesDemo,
    RenderPropDemo,
  },
};

export default ContentRuPage;
