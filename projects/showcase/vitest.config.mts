import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookAngularVitest } from '@storybook/angular-vite/vitest';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { optimizeDepsInclude } from './.storybook/main';
import { locales } from './src/i18n/locale';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Runs every Storybook story (render + play function) as a test in headless Chromium:
 * `npm run test:stories`. One project per language (`storybook-en`, `storybook-ru`, ...): the
 * toolbar language is a global, so each project starts the stories with its own `locale`
 * (`__STORY_LOCALE__`, read in `.storybook/preview.ts`). A new language in `src/i18n/locale.ts` is
 * covered automatically. Run one: `npm run test:stories -- --project storybook-ru`.
 */
export default defineConfig({
  test: {
    projects: Object.keys(locales).map((id) => ({
      extends: true,
      define: { __STORY_LOCALE__: JSON.stringify(id) },
      plugins: [
        storybookAngularVitest({
          zoneless: true,
          styles: [path.join(dirname, 'src/styles.scss')],
        }),
        storybookTest({ configDir: path.join(dirname, '.storybook') }),
      ],
      optimizeDeps: { include: optimizeDepsInclude },
      test: {
        name: `storybook-${id}`,
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{ browser: 'chromium' as const }],
        },
      },
    })),
  },
});
