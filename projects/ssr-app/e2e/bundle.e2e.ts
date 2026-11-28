import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

describe('browser bundle', () => {
  it('contains no server renderer code (G5)', () => {
    const offenders = files('dist/ssr-app/browser')
      .filter((file) => /\.(js|mjs)$/.test(file))
      .filter((file) =>
        readFileSync(file, 'utf8').includes(
          'Portals are not currently supported by the server renderer',
        ),
      );
    expect(offenders).toEqual([]);
  });

  it('contains no platform-server code', () => {
    const offenders = files('dist/ssr-app/browser')
      .filter((file) => /\.(js|mjs)$/.test(file))
      .filter((file) => readFileSync(file, 'utf8').includes('BEFORE_APP_SERIALIZED'));
    expect(offenders).toEqual([]);
  });
});
