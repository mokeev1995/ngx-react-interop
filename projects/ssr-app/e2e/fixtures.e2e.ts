import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it } from 'vitest';

const FIXTURE_DIR = 'projects/showcase/src/stories/ssr/fixtures';
const PAGES: Record<string, string> = {
  'prerendered.html': 'dist/ssr-app/browser/prerendered/index.html',
  'product-1.html': 'dist/ssr-app/browser/products/1/index.html',
};

/** What a visitor without JavaScript gets, minus anything that points at build artifacts. */
function toFixture(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<link[^>]*>/g, '')
    .replace(/<base[^>]*>/g, '');
}

/**
 * The Storybook "SSR/Server output" story shows these files. They are the real prerendered output
 * of `ssr-app`; regenerate with `UPDATE_SSR_FIXTURES=1 npm run test:ssr`.
 */
describe.each(Object.entries(PAGES))('SSR fixture %s', (name, source) => {
  it('matches the prerendered output', () => {
    const expected = toFixture(readFileSync(source, 'utf8'));
    const path = `${FIXTURE_DIR}/${name}`;
    if (process.env['UPDATE_SSR_FIXTURES']) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, expected);
      return;
    }
    expect(
      readFileSync(path, 'utf8'),
      'SSR fixture is outdated: run UPDATE_SSR_FIXTURES=1 npm run test:ssr',
    ).toBe(expected);
  });
});
