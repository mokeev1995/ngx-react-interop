import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { AdHocChipDemo } from '../../../demos/bridges/ad-hoc-chip';
import { ButtonDemo } from '../../../demos/bridges/button';
import { ChipDemo } from '../../../demos/bridges/chip';
import { CollectedChildrenDemo } from '../../../demos/bridges/collected-children';
import { PropsFromDirectivesDemo } from '../../../demos/bridges/props-from-directives';
import { RefFocusDemo } from '../../../demos/bridges/ref-focus';
import { MuiButton } from '@showcase/bridges/mui/button';
import { MuiChip } from '@showcase/bridges/mui/chip';
import { MuiSlider } from '@showcase/bridges/mui/slider';
import { MuiTextField } from '@showcase/bridges/mui/text-field';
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
  playgrounds: {
    ButtonPlayground: {
      target: MuiButton,
      template: `<ng-doc-selector label="Save" variant="contained" />`,
    },
    ChipPlayground: { target: MuiChip, template: `<ng-doc-selector label="Angular" />` },
    SliderPlayground: { target: MuiSlider, template: `<ng-doc-selector />` },
    TextFieldPlayground: { target: MuiTextField, template: `<ng-doc-selector label="Name" />` },
  },
};

export default BridgingComponentsRuPage;
