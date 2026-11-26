import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/angular-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.ts'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/angular-vite',
    options: {
      // Absolute path: the default ('./.storybook/tsconfig.json') is resolved from the CWD, which is the
      // repo root in this workspace. With a wrong tsconfig, signal input()/output() bindings are silently lost.
      tsconfig: fileURLToPath(new URL('./tsconfig.json', import.meta.url)),
    },
  },
};

export default config;
