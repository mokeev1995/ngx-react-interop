import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const browserDir = 'dist/ssr-app/browser';

describe.each([
  ['prerendered/index.html', /MuiButton-root/],
  ['products/1/index.html', /Product (<!-- -->)?1</],
  ['products/2/index.html', /Product (<!-- -->)?2</],
])('prerendered file %s', (file, content) => {
  const html = readFileSync(`${browserDir}/${file}`, 'utf8');

  it('contains the React markup, the skip-hydration mark and the transfer state', () => {
    expect(html).toMatch(content);
    expect(html).toMatch(/ngskiphydration/i);
    expect(html).toContain('ngx-react-interop:ssr');
  });

  it('contains no leftover markers', () => {
    expect(html).not.toContain('nri-ssr-portal');
  });
});
