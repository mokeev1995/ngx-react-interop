import type { NgDocCategory } from '@ng-doc/core';
import { provideNgDocTexts } from '@ng-doc/app';
import { NG_DOC_TEXTS_RU } from '@ng-doc/app/texts/ru';

const RussianCategory: NgDocCategory = {
  title: 'Русский',
  route: 'ru',
  order: 2,
  expandable: true,
  expanded: true,
  // Тексты интерфейса ng-doc (поиск, демки, оглавление, API) — по-русски для всей ветки.
  providers: [provideNgDocTexts(NG_DOC_TEXTS_RU)],
};

export default RussianCategory;
