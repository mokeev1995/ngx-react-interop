import { addons } from 'storybook/manager-api';
import { sidebarRu } from '../src/i18n/sidebar';

/**
 * Translates sidebar labels with the language chosen in the toolbar (`storybook-i18n` keeps it in
 * the `locale` global). `renderLabel` runs on every sidebar render, so a language switch applies
 * without a reload. Labels without a Russian entry keep their English name.
 */
addons.setConfig({
  sidebar: {
    renderLabel: (item, api) => {
      const locale = api.getGlobals()['locale'];
      if (locale !== 'ru') return item.name;
      // Story names are the export names with spaces ("Button Content" for `ButtonContent`).
      return sidebarRu[item.name] ?? sidebarRu[item.name.replaceAll(' ', '')] ?? item.name;
    },
  },
});
