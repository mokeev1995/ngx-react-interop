import { spawn, type ChildProcess } from 'node:child_process';

/** Port of the built SSR server used by the E2E tests. */
export const PORT = 4400;
export const BASE_URL = `http://localhost:${PORT}`;

let server: ChildProcess | undefined;

/** Vitest global setup: starts `dist/ssr-app/server/server.mjs` and waits until `GET /` answers. */
export async function setup(): Promise<void> {
  server = spawn('node', ['dist/ssr-app/server/server.mjs'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'inherit',
  });
  const deadline = Date.now() + 30_000;
  for (;;) {
    try {
      const response = await fetch(BASE_URL + '/client');
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    if (Date.now() > deadline) throw new Error('ssr-app server did not start within 30 s');
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

/** Vitest global teardown: stops the server. */
export async function teardown(): Promise<void> {
  server?.kill();
}
