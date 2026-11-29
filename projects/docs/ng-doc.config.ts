import type { NgDocConfiguration } from '@ng-doc/builder';

const config: NgDocConfiguration = {
  docsPath: 'projects/docs/docs',
  tsConfig: 'projects/docs/tsconfig.app.json',
  guide: { anchorHeadings: ['h1', 'h2', 'h3', 'h4'] },
  // Angular components keep members `protected` for the template: not part of the API reference.
  api: { protectedMembers: false },
  // Providers of the demo pages (isolated demos run in an application of their own).
  demoProviders: () => import('./docs/demo.providers'),
  repoConfig: {
    url: 'https://github.com/mokeev1995/ngx-react-interop',
    mainBranch: 'main',
    releaseBranch: 'main',
    platform: 'github',
  },
};

export default config;
