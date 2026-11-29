import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { ReactiveFormsDemo } from '../../../demos/forms/reactive-forms';
import { SignalFormsDemo } from '../../../demos/forms/signal-forms';

const FormsRuPage: NgDocPage = {
  title: 'Формы',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'forms',
  order: 6,
  demos: { ReactiveFormsDemo, SignalFormsDemo },
};

export default FormsRuPage;
