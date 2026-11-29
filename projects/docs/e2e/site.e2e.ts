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

  it('switches the language, the sidebar and the navbar together', async () => {
    const { page, problems } = await open('/en/guides/forms');
    const sidebar = page.locator('ng-doc-sidebar');
    await expect.poll(() => sidebar.innerText()).toContain('Guides');
    expect(await sidebar.innerText()).not.toContain('Руководства');

    await page.getByRole('button', { name: 'Language' }).click();
    await page.getByRole('link', { name: 'Русский' }).click();
    await page.waitForURL('**/ru/guides/forms');
    await expect.poll(() => sidebar.innerText()).toContain('Руководства');
    expect(await sidebar.innerText()).not.toContain('Guides');
    await expect
      .poll(() => page.evaluate(() => document.body.textContent))
      .toContain('На этой странице');
    expect(await page.locator('html').getAttribute('lang')).toBe('ru');
    // The navbar is rebuilt in Russian too, and the choice is remembered.
    await page.getByRole('button', { name: 'Язык' }).waitFor();
    expect(await page.evaluate(() => localStorage.getItem('docs-locale'))).toBe('ru');
    expect(problems).toEqual([]);
    await page.close();
  });

  it('keeps the language on pages that have none of their own', async () => {
    const { page } = await open('/ru/introduction');
    await page.locator('ng-doc-sidebar').getByText('API Reference').click();
    await page.waitForURL('**/api');
    await page.getByRole('button', { name: 'Язык' }).waitFor();
    await page.close();
  });

  it('redirects the root and the bare language paths to the introduction', async () => {
    for (const [from, to] of [
      ['/', '/en/introduction'],
      ['/en', '/en/introduction'],
      ['/ru', '/ru/introduction'],
    ]) {
      const { page } = await open(from);
      await page.waitForURL('**' + to);
      await page.close();
    }
  });

  it('cycles auto, light and dark, keeps the text readable and remembers the theme', async () => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(BASE_URL + '/en/introduction');
    const toggle = page.locator('ng-doc-theme-toggle button');
    const html = page.locator('html');
    const colors = async () => ({
      background: await html.evaluate((el) => getComputedStyle(el).backgroundColor),
      heading: await page
        .locator('h1')
        .first()
        .evaluate((el) => getComputedStyle(el).color),
    });
    await page.locator('h1').first().waitFor();

    // Auto is the default and follows the system (dark here).
    await expect.poll(() => html.getAttribute('data-theme')).toBe('auto');
    const auto = await colors();
    expect(auto.background).not.toBe('rgb(255, 255, 255)');

    await toggle.click();
    await expect.poll(() => html.getAttribute('data-theme')).toBeNull();
    expect((await colors()).background).toBe('rgb(255, 255, 255)');

    await toggle.click();
    await expect.poll(() => html.getAttribute('data-theme')).toBe('dark');
    // The page text is light on the dark background, not MUI's dark text.
    expect(await colors()).toEqual(auto);

    await page.reload();
    await expect.poll(() => html.getAttribute('data-theme')).toBe('dark');
    await context.close();
  });

  it('follows the system colour scheme in the auto theme', async () => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto(BASE_URL + '/en/introduction');
    await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('auto');
    const background = () =>
      page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    expect(await background()).toBe('rgb(255, 255, 255)');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(background).not.toBe('rgb(255, 255, 255)');
    await context.close();
  });

  it('shows the repository as an icon link', async () => {
    const { page } = await open('/en/introduction');
    const link = page.getByRole('link', { name: 'GitHub repository' });
    await link.waitFor();
    expect(await link.getAttribute('href')).toBe('https://github.com/mokeev1995/ngx-react-interop');
    expect(await link.locator('svg').count()).toBe(1);
    await page.close();
  });

  it('follows a saved choice over the browser language at the root', async () => {
    const context = await browser.newContext({ locale: 'ru-RU' });
    const page = await context.newPage();
    await page.goto(BASE_URL + '/');
    await page.waitForURL('**/ru/introduction');
    await page.getByRole('button', { name: 'Язык' }).click();
    await page.getByRole('link', { name: 'English' }).click();
    await page.waitForURL('**/en/introduction');
    await page.goto(BASE_URL + '/');
    await page.waitForURL('**/en/introduction');
    await context.close();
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
