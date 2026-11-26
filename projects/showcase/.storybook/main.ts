import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/angular-vite';
import { mergeConfig } from 'vite';

const src = fileURLToPath(new URL('../src', import.meta.url));

/**
 * Dependencies Vite pre-bundles up front. When Vite discovers them on first use instead, it reloads
 * the page (Storybook) or the test run (Vitest) and `play` functions run twice. MUI deep imports
 * are collected from the sources, so the list never goes stale.
 */
export const optimizeDepsInclude = [
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-dev-runtime',
  'storybook/internal/csf',
  ...new Set(
    globSync('**/*.{ts,tsx}', { cwd: src }).flatMap((file) =>
      [...readFileSync(`${src}/${file}`, 'utf8').matchAll(/from '(@mui\/[^']+)'/g)].map(
        ([, specifier]) => specifier as string,
      ),
    ),
  ),
];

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
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, { optimizeDeps: { include: optimizeDepsInclude } }),
};

export default config;
