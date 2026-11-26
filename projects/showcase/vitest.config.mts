import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookAngularVitest } from '@storybook/angular-vite/vitest';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { optimizeDepsInclude } from './.storybook/main';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** Runs every Storybook story (render + play function) as a test in headless Chromium: `npm run test:stories`. */
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          storybookAngularVitest({
            zoneless: true,
            styles: [path.join(dirname, 'src/styles.scss')],
          }),
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        optimizeDeps: { include: optimizeDepsInclude },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
