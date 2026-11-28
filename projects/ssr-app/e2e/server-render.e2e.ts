import { describe, expect, it } from 'vitest';
import { BASE_URL } from './server';

describe('server rendering', () => {
  it('serves the client-rendered route', async () => {
    const response = await fetch(`${BASE_URL}/client`);
    expect(response.status).toBe(200);
  });

  it('GET / contains the server-rendered MUI button', async () => {
    const html = await (await fetch(`${BASE_URL}/`)).text();
    expect(html).toMatch(/<button[^>]*class="[^"]*MuiButton-root/);
    expect(html).toContain('Clicked 0');
    expect(html).not.toContain('nri-ssr-portal');
  });

  it('renders a reactSlot template at the slot position without JavaScript', async () => {
    const html = await (await fetch(`${BASE_URL}/`)).text();
    expect(html).toMatch(/MuiButton-startIcon[^>]*>(?:<[^>]*>)*<span class="slot-icon">/);
  });

  it('keeps the component styles on every request (per-request Emotion cache)', async () => {
    for (let i = 0; i < 3; i++) {
      const html = await (await fetch(`${BASE_URL}/`)).text();
      expect(html).toMatch(/<style[^>]*data-emotion="css [^"]*MuiButton-root"/);
    }
  });

  it('GET /prerendered contains the prerendered MUI button', async () => {
    const html = await (await fetch(`${BASE_URL}/prerendered`)).text();
    expect(html).toMatch(/<button[^>]*class="[^"]*MuiButton-root/);
  });

  it('GET /client stays client-rendered', async () => {
    const html = await (await fetch(`${BASE_URL}/client`)).text();
    expect(html).not.toContain('MuiButton-root');
  });
});

describe('ecosystem on the server', () => {
  it('prerendered /products/:id gives route params and location to React', async () => {
    const html = await (await fetch(`${BASE_URL}/products/2`)).text();
    expect(html).toMatch(/Product (<!-- -->)?2</);
    expect(html).toMatch(/class="location">\/products\/2</);
    expect(html).toMatch(/<a [^>]*href="\/products\/3"/);
  });

  it('reads query params on a request-time (SSR) URL', async () => {
    const html = await (await fetch(`${BASE_URL}/items/1?tab=reviews`)).text();
    expect(html).toMatch(/Product (<!-- -->)?1</);
    expect(html).toMatch(/class="tab">reviews</);
  });

  it('renders the Signal Forms value in the text field', async () => {
    const html = await (await fetch(`${BASE_URL}/forms`)).text();
    expect(html).toMatch(/<input[^>]*value="Ada"/);
  });
});
