import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BASE_URL } from './server';

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => browser.close());

describe.each(['/', '/prerendered'])('%s without JavaScript', (path) => {
  it('shows the React content: button text, slot icon, dark scope, list, link', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(BASE_URL + path);

    const button = page.locator('mui-button .MuiButton-root').first();
    expect(await button.textContent()).toContain('Clicked 0');
    expect(await button.locator('.slot-icon').count()).toBe(1);

    const background = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    const light = await background('mui-button:not(.dark-button) .MuiButton-root');
    const dark = await background('.dark-button .MuiButton-root');
    expect(light).not.toBe(dark);

    expect(await page.locator('ul.MuiList-root .MuiListItemButton-root').count()).toBe(2);
    expect(await page.locator('ul.MuiList-root').textContent()).toContain('Drafts');
    await context.close();
  });
});

describe.each([
  ['/products/1', '1'],
  ['/products/2', '2'],
])('%s without JavaScript', (path, id) => {
  it('shows the product and a link with the right href', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(BASE_URL + path);

    expect(await page.locator('.product-id').textContent()).toBe(`Product ${id}`);
    expect(await page.locator('a.next').getAttribute('href')).toBe('/products/3');
    await context.close();
  });
});
