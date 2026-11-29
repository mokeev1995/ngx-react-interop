import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { DependencyInjectionDemo } from '../../../demos/angular-data/dependency-injection';
import { ObservablesDemo } from '../../../demos/angular-data/observables';
import { ResourcesDemo } from '../../../demos/angular-data/resources';
import { SignalsDemo } from '../../../demos/angular-data/signals';

const AngularDataRuPage: NgDocPage = {
  title: 'Данные Angular в React',
  mdFile: './index.md',
  category: GuidesCategory,
  route: 'angular-data-in-react',
  order: 4,
  demos: { DependencyInjectionDemo, ObservablesDemo, ResourcesDemo, SignalsDemo },
};

export default AngularDataRuPage;
