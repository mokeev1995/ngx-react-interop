import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { AdHocChipDemo } from '../../../demos/bridges/ad-hoc-chip';
import { ButtonDemo } from '../../../demos/bridges/button';
import { ChipDemo } from '../../../demos/bridges/chip';
import { CollectedChildrenDemo } from '../../../demos/bridges/collected-children';
import { PropsFromDirectivesDemo } from '../../../demos/bridges/props-from-directives';
import { RefFocusDemo } from '../../../demos/bridges/ref-focus';
import { SliderDemo } from '../../../demos/bridges/slider';

const BridgingComponentsRuPage: NgDocPage = {
  title: 'Мосты для компонентов',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'bridging-components',
  order: 2,
  demos: {
    AdHocChipDemo,
    ButtonDemo,
    ChipDemo,
    CollectedChildrenDemo,
    PropsFromDirectivesDemo,
    RefFocusDemo,
    SliderDemo,
  },
};

export default BridgingComponentsRuPage;
