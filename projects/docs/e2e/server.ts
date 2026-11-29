import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

/** Port of the static server used by the docs E2E tests. */
export const PORT = 4401;
export const BASE_URL = `http://localhost:${PORT}`;
const root = 'dist/docs/browser';
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

let server: Server | undefined;

/** Vitest global setup: serves `dist/docs/browser`, falling back to `index.csr.html`. */
export async function setup(): Promise<void> {
  const instance = createServer((request, response) => {
    const path = normalize(decodeURIComponent((request.url ?? '/').split(/[?#]/)[0]));
    let file = join(root, path);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    const found = existsSync(file);
    if (!found) file = join(root, 'index.csr.html');
    response.writeHead(found ? 200 : 404, {
      'content-type': types[extname(file)] ?? 'application/octet-stream',
    });
    response.end(readFileSync(file));
  });
  server = instance;
  await new Promise<void>((resolve) => instance.listen(PORT, resolve));
}

/** Vitest global teardown. */
export async function teardown(): Promise<void> {
  server?.close();
}
