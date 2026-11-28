import { describe, expect, it } from 'vitest';
import { BASE_URL } from './server';

/** `SERVER_TIMEOUT` of the SSR test app (app.config.server.ts). */
const TIMEOUT = 1500;

describe('server render failures', () => {
  it('/broken answers 200, renders the healthy bridge and keeps the broken one’s Angular content', async () => {
    const response = await fetch(`${BASE_URL}/broken`);
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toMatch(/MuiButton-root/);
    expect(html).toContain('Angular content of the broken bridge');
    expect(html).not.toContain('nri-ssr-portal');
  });

  it('/slow answers within the timeout plus two seconds and keeps the Angular content', async () => {
    const started = Date.now();
    const response = await fetch(`${BASE_URL}/slow`);
    const html = await response.text();
    expect(Date.now() - started).toBeLessThan(TIMEOUT + 2000);
    expect(response.status).toBe(200);
    expect(html).toContain('Loading…');
  });
});
