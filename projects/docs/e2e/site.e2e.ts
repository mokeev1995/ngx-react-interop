import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BASE_URL } from './server';

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => browser.close());

async function open(path: string): Promise<{ page: Page; problems: string[] }> {
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage();
  const problems: string[] = [];
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(BASE_URL + path);
  return { page, problems };
}

describe('docs site', () => {
  it('runs the bridging demos and the playground without console problems', async () => {
    const { page, problems } = await open('/en/guides/bridging-components');
    const button = page.locator('demo-button .MuiButton-root');
    await button.waitFor();
    await button.click();
    await expect.poll(() => page.locator('demo-button [role=status]').innerText()).toBe('1');
    const playground = page.locator('ng-doc-playground').first();
    await playground.locator('.MuiButton-root').waitFor();
    await playground.getByText('disabled', { exact: true }).last().click();
    await expect.poll(() => playground.locator('.MuiButton-root').isDisabled()).toBe(true);
    // Angular's own `disabled` warning of the reactive-forms example is not on this page.
    expect(problems).toEqual([]);
    await page.close();
  });

  it('switches the language and localizes the table of contents', async () => {
    const { page } = await open('/en/guides/forms');
    await page.locator('docs-language-switcher a', { hasText: 'Русский' }).click();
    await page.waitForURL('**/ru/guides/forms');
    await expect
      .poll(() => page.evaluate(() => document.body.textContent))
      .toContain('На этой странице');
    await page.close();
  });

  it('shows an isolated demo in its own application and logs the error', async () => {
    const { page } = await open('/demo-preview/en/guides/react-contexts/ErrorHandlingDemo');
    await page.locator('body').waitFor();
    await page.getByLabel('fail').check();
    await expect.poll(() => page.locator('body').innerText()).toMatch(/error|ошибк/i);
    await page.close();
  });

  it('finds the API page of provideReactInterop by search', async () => {
    const { page } = await open('/en/introduction');
    await page.waitForLoadState('networkidle');
    await page.getByText('Search docs…').first().click();
    await page.getByRole('dialog').locator('input').fill('provideReactInterop');
    await page.getByText('open symbol page').waitFor();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/api/functions/core/provideReactInterop');
    await page.close();
  });
});
