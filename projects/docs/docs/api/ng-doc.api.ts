import type { NgDocApi } from '@ng-doc/core';

/** Публичный API библиотеки: по странице на каждый экспорт точек входа. */
const api: NgDocApi = {
  title: 'API Reference',
  route: 'api',
  keyword: 'ApiReference',
  order: 3,
  scopes: [
    {
      name: 'ngx-react-interop',
      route: 'core',
      order: 1,
      include: 'projects/ngx-react-interop/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/react',
      route: 'react',
      order: 2,
      include: 'projects/ngx-react-interop/react/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/forms',
      route: 'forms',
      order: 3,
      include: 'projects/ngx-react-interop/forms/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/router',
      route: 'router',
      order: 4,
      include: 'projects/ngx-react-interop/router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/react-router',
      route: 'react-router',
      order: 5,
      include: 'projects/ngx-react-interop/react-router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/tanstack-router',
      route: 'tanstack-router',
      order: 6,
      include: 'projects/ngx-react-interop/tanstack-router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/testing',
      route: 'testing',
      order: 7,
      include: 'projects/ngx-react-interop/testing/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/server',
      route: 'server',
      order: 8,
      include: 'projects/ngx-react-interop/server/src/public-api.ts',
    },
  ],
};

export default api;
