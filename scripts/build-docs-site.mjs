// Builds the public documentation site into dist/docs/browser:
//   1. the ng-doc site (prerendered, `/en`, `/ru`, `/api`);
//   2. the showcase app, served at `<base>/showcase/` (routing demos embed it as an iframe);
//   3. `404.html` (the client-rendered shell: GitHub Pages has no SPA fallback) and `.nojekyll`.
// `DOCS_BASE_HREF` (default `/`, on GitHub Pages `/ngx-react-interop/`) is the site's base path.
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.DOCS_BASE_HREF ?? '/';
if (!base.startsWith('/') || !base.endsWith('/')) {
  throw new Error(`DOCS_BASE_HREF must start and end with "/", got "${base}"`);
}
const out = join('dist', 'docs', 'browser');
const showcaseTmp = join('dist', 'showcase-site');
const ng = (args) => execFileSync('npx', ['ng', ...args], { stdio: 'inherit', env: process.env });

ng(['build', 'docs']);
rmSync(showcaseTmp, { recursive: true, force: true });
ng([
  'build',
  'showcase',
  `--base-href=${base}showcase/`,
  `--output-path=${showcaseTmp}`,
  '--configuration=production',
]);
cpSync(join(showcaseTmp, 'browser'), join(out, 'showcase'), { recursive: true });
rmSync(showcaseTmp, { recursive: true, force: true });
copyFileSync(join(out, 'index.csr.html'), join(out, '404.html'));
writeFileSync(join(out, '.nojekyll'), '');
console.log(`docs site ready: ${out} (base ${base})`);
