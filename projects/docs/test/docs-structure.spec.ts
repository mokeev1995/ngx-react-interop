import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = 'projects/docs/docs';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const filesOf = (lang: string) => walk(join(root, lang)).map((f) => relative(join(root, lang), f));
const pageDirs = (lang: string) =>
  filesOf(lang)
    .filter((f) => f.endsWith('index.md'))
    .map((f) => f.slice(0, -'index.md'.length));
const keyword = (file: string) => /^keyword:\s*(\S+)/m.exec(readFileSync(file, 'utf8'))?.[1];

describe('docs structure', () => {
  it('mirrors the en and ru trees', () => {
    expect(filesOf('ru').sort()).toEqual(filesOf('en').sort());
  });

  it('has exactly ng-doc.page.ts and index.md in each page folder', () => {
    for (const lang of ['en', 'ru']) {
      for (const dir of pageDirs(lang)) {
        const names = readdirSync(join(root, lang, dir)).sort();
        expect(names, `${lang}/${dir}`).toEqual(['index.md', 'ng-doc.page.ts']);
      }
    }
  });

  it('has unique keywords: XPage in en, XRuPage in ru', () => {
    const seen = new Set<string>();
    for (const dir of pageDirs('en')) {
      const en = keyword(join(root, 'en', dir, 'index.md'));
      const ru = keyword(join(root, 'ru', dir, 'index.md'));
      expect(en, `en/${dir}`).toMatch(/Page$/);
      expect(en, `en/${dir}`).not.toMatch(/RuPage$/);
      expect(ru).toBe(en!.replace(/Page$/, 'RuPage'));
      for (const k of [en!, ru!]) {
        expect(seen.has(k), `duplicate keyword ${k}`).toBe(false);
        seen.add(k);
      }
    }
  });

  it('lists every showcase scenario in scenario-pages.ts, one to one', () => {
    const names = (file: string) =>
      [...readFileSync(file, 'utf8').matchAll(/^\s{4}name: (['"`])(.*)\1,$/gm)].map((m) => m[2]);
    expect(names(join(root, 'scenario-pages.ts')).sort()).toEqual(
      names('projects/showcase/src/stories/scenarios.ts').sort(),
    );
  });

  it('registers every demo in an en and a ru page', () => {
    const pages = (lang: string) =>
      walk(join(root, lang))
        .filter((f) => f.endsWith('ng-doc.page.ts'))
        .map((f) => readFileSync(f, 'utf8'))
        .join('\n');
    const en = pages('en');
    const ru = pages('ru');
    const demos = walk(join(root, 'demos')).flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/export class (\w+Demo)\b/g)].map((m) => m[1]),
    );
    expect(demos.length).toBeGreaterThan(0);
    for (const demo of demos) {
      expect(en, `${demo} in en`).toMatch(new RegExp(`\\b${demo}\\b`));
      expect(ru, `${demo} in ru`).toMatch(new RegExp(`\\b${demo}\\b`));
    }
  });

  it('has no MDX leftovers in the markdown', () => {
    for (const lang of ['en', 'ru']) {
      for (const f of walk(join(root, lang)).filter((p) => p.endsWith('.md'))) {
        expect(readFileSync(f, 'utf8'), f).not.toMatch(/<Canvas|<En>|<Ru>|<Meta|sourceState/);
      }
    }
  });

  it('keeps the root folders in place', () => {
    expect(existsSync(join(root, 'api/ng-doc.api.ts'))).toBe(true);
  });
});
