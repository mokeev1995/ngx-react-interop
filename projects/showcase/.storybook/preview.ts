import type { Preview } from '@storybook/angular-vite';
import { trackStartArgs } from '../src/testing/update-args';
import { locale, locales, type LocaleId } from '../src/i18n/locale';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  // `storybook-i18n` adds the language selector to the toolbar and keeps it in the URL.
  initialGlobals: { locale: 'en', locales },
  beforeEach: (context) => trackStartArgs(context),
  decorators: [
    (story, context) => {
      locale.set(context.globals['locale'] as LocaleId);
      return story();
    },
  ],
};

export default preview;
