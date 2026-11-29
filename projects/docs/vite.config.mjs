import path from 'node:path';

import { createNgDocAngularPlugins } from '@ng-doc/builder/generator/vite/angular/index.js';
import {
  createNgDocApplicationPlugin,
  createNgDocVitePlugin,
} from '@ng-doc/builder/generator/vite/index.js';

const workspaceRoot = path.resolve(import.meta.dirname, '../..');
const project = path.join(workspaceRoot, 'projects/docs');
const tsconfig = path.join(project, 'tsconfig.app.json');

export default {
  root: path.join(project, 'src'),
  publicDir: false,
  base: process.env.DOCS_BASE_HREF ?? '/',
  // Analog turns Vite's own transform off; React `.tsx` files (examples, library) still need JSX.
  oxc: { include: /\.[jt]sx$/, jsx: { runtime: 'automatic' } },
  plugins: [
    createNgDocApplicationPlugin({
      workspaceRoot,
      sourceRoot: 'projects/docs/src',
      browser: 'projects/docs/src/main.ts',
      server: 'projects/docs/src/main.server.ts',
      polyfills: [],
      styles: [
        'node_modules/@ng-doc/app/styles/global.css',
        'node_modules/@ng-doc/app/styles/themes/dark.css',
        'projects/docs/src/styles.scss',
      ],
      assets: [
        { glob: '**/*', input: 'projects/docs/public' },
        { glob: '**/*', input: 'node_modules/@ng-doc/app/assets', output: 'assets/ng-doc/app' },
        {
          glob: '**/*',
          input: 'node_modules/@ng-doc/ui-kit/assets',
          output: 'assets/ng-doc/ui-kit',
        },
      ],
    }),
    createNgDocVitePlugin({
      analogLiveReload: true,
      angularPlugins: createNgDocAngularPlugins({ tsconfig, workspaceRoot, liveReload: true }),
      angularComponentProbe: path.join(project, 'src/app/app.ts'),
      generator: {
        projectId: 'docs',
        workspaceRoot,
        configFile: path.join(project, 'ng-doc.config.ts'),
        defaults: {
          docsRoot: path.join(project, 'docs'),
          tsConfig: tsconfig,
          outputRoot: path.join(workspaceRoot, 'ng-doc/docs'),
          cacheRoot: path.join(workspaceRoot, '.cache/ng-doc/docs'),
        },
      },
    }),
  ],
};
