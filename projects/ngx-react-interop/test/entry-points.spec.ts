import manifest from '../package.json';

/**
 * Guards the package layout: every secondary entry point declared in `exports` must be importable
 * through its public package name (resolved via tsconfig `paths`, exactly as consumers will import it).
 */
const entryPointLoaders: Record<string, () => Promise<unknown>> = {
  '.': () => import('ngx-react-interop'),
  './react': () => import('ngx-react-interop/react'),
  './forms': () => import('ngx-react-interop/forms'),
  './router': () => import('ngx-react-interop/router'),
  './react-router': () => import('ngx-react-interop/react-router'),
  './tanstack-router': () => import('ngx-react-interop/tanstack-router'),
  './testing': () => import('ngx-react-interop/testing'),
  './server': () => import('ngx-react-interop/server'),
};

describe('package entry points', () => {
  it('declares exactly the known entry points in package.json exports', () => {
    expect(Object.keys(manifest.exports).sort()).toEqual(Object.keys(entryPointLoaders).sort());
  });

  it.each(Object.entries(entryPointLoaders))(
    'entry point %s is importable',
    async (_name, load) => {
      await expect(load()).resolves.toBeTypeOf('object');
    },
  );
});
