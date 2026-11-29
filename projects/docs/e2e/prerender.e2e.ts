import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const browserDir = 'dist/docs/browser';
const read = (file: string) => readFileSync(join(browserDir, file), 'utf8');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? htmlFiles(path) : path.endsWith('.html') ? [path] : [];
  });
}

describe('prerendered docs', () => {
  it('renders the bridges into the HTML', () => {
    expect(read('en/guides/bridging-components/index.html')).toContain('MuiButton-root');
  });

  it('syncs the locale on the server', () => {
    expect(read('ru/guides/bridging-components/index.html')).toContain('Сохранить');
  });

  it('prerenders the root as the English introduction and Russian pages with lang="ru"', () => {
    expect(read('index.html')).toContain('lang="en"');
    expect(read('index.html')).toContain('data-theme="auto"');
    expect(read('index.html')).toContain('Introduction');
    expect(read('ru/introduction/index.html')).toContain('lang="ru"');
  });

  it('has the introduction in both languages, the root and the CSR fallback', () => {
    for (const file of [
      'en/introduction/index.html',
      'ru/introduction/index.html',
      'index.html',
      'index.csr.html',
    ]) {
      expect(existsSync(join(browserDir, file)), file).toBe(true);
    }
  });

  it('prerenders the API reference', () => {
    expect(existsSync(join(browserDir, 'api/functions/core/provideReactInterop/index.html'))).toBe(
      true,
    );
  });

  it('leaves no SSR markers in any page', () => {
    for (const file of htmlFiles(browserDir)) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('nri-ssr-portal');
    }
  });
});
