import type { Preview } from '@storybook/angular-vite';
import { configure } from 'storybook/test';
import { trackStartArgs } from '../src/testing/update-args';
import { locale, locales, type LocaleId } from '../src/i18n/locale';

/** Set by `vitest.config.mts` for the per-language story test projects; absent in Storybook. */
declare const __STORY_LOCALE__: LocaleId | undefined;

const preview: Preview = {
  parameters: {
    options: {
      // Reading order, not alphabetical: orientation first, then guides, then the examples from
      // the basics (bridges, content) to the specifics. Unlisted groups follow, test-only last.
      storySort: {
        order: [
          'Introduction',
          'Getting started',
          'Guides',
          [
            'Core concepts',
            'Bridging components',
            'Content and Angular in React',
            'Angular data in React',
            'React contexts',
            'Forms',
            'Routing',
            'Server rendering',
            'Compatibility and SSR',
            'Testing your bridges',
            'Recipes',
            'Troubleshooting and FAQ',
          ],
          'Bridges',
          'Content',
          'Angular data in React',
          'Angular in React',
          'Contexts',
          'Forms',
          'Routing',
          'Core',
          'SSR',
          '*',
          'Internal',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  // `storybook-i18n` adds the language selector to the toolbar and keeps it in the URL.
  initialGlobals: {
    locale: typeof __STORY_LOCALE__ === 'undefined' ? 'en' : __STORY_LOCALE__,
    locales,
  },
  // `findBy*` and `waitFor` give up after 1 s by default; lazy chunks, resources and timers are
  // slower on a busy machine, and a wait that succeeds costs nothing extra.
  beforeAll: () => configure({ asyncUtilTimeout: 5000 }),
  beforeEach: (context) => trackStartArgs(context),
  decorators: [
    (story, context) => {
      locale.set(context.globals['locale'] as LocaleId);
      return story();
    },
  ],
};

export default preview;
