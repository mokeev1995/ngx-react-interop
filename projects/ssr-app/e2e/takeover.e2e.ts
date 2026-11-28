import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BASE_URL } from './server';

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => browser.close());

/**
 * Counts painted frames in which a bridge host is empty. The check runs in a task after the
 * frame (all animation-frame callbacks, Angular's included, have run and the frame is painted).
 */
/** Root element of each kind of bridge on the demo page. */
const REACT_ROOT = '.MuiButton-root, .MuiList-root, .MuiListItemButton-root';

const FRAME_RECORDER = `
  const REACT_ROOT = '${REACT_ROOT}';
  window.__badFrames = 0;
  window.__frames = 0;
  (function frame() {
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.__frames++;
        const hosts = document.querySelectorAll('[data-nri-ssr]');
        if ([...hosts].some((host) => !host.querySelector(REACT_ROOT))) window.__badFrames++;
      }, 0);
      frame();
    });
  })();
`;

async function open(path: string, options: { recordFrames?: boolean; throttle?: number } = {}) {
  const context: BrowserContext = await browser.newContext();
  const page: Page = await context.newPage();
  const problems: string[] = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(String(error)));
  if (options.recordFrames) await page.addInitScript(FRAME_RECORDER);
  if (options.throttle) {
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: options.throttle });
  }
  await page.goto(BASE_URL + path);
  return { context, page, problems };
}

describe.each(['/', '/prerendered'])('takeover of %s', (path) => {
  it('hydrates without errors, leaves no markers and keeps the bridge interactive', async () => {
    const { context, page, problems } = await open(path);
    await page.waitForFunction(() => document.querySelector('mui-button button') !== null);
    await page.waitForTimeout(300);

    expect(problems.filter((p) => !/favicon/.test(p))).toEqual([]);
    expect(await page.locator('nri-ssr-portal').count()).toBe(0);
    for (const host of await page.locator('[data-nri-ssr]').all()) {
      // One React root per host (style elements are Emotion's, not content).
      expect(await host.locator(':scope > :not(style)').count()).toBe(1);
    }

    await page.locator('mui-button button').first().click();
    await expect
      .poll(() => page.locator('mui-button button').first().textContent())
      .toContain('Clicked 1');
    await context.close();
  });

  it('never shows an empty bridge host (10 loads, 4x CPU throttling)', async () => {
    let bad = 0;
    for (let i = 0; i < 10; i++) {
      const { context, page } = await open(path, { recordFrames: true, throttle: 4 });
      await page.waitForTimeout(600);
      bad += await page.evaluate(() => (window as unknown as { __badFrames: number }).__badFrames);
      await context.close();
    }
    expect(bad).toBe(0);
  });
});

describe('/deferred', () => {
  it('shows server markup first and hydrates the block on interaction', async () => {
    const { context, page, problems } = await open('/deferred', { recordFrames: true });
    expect(await page.locator('mui-button .MuiButton-root').count()).toBe(1);

    // The first click hydrates the block; clicks on server markup are not replayed (ADR 0013), so
    // keep clicking until the live bridge reacts.
    await expect
      .poll(
        async () => {
          await page.locator('mui-button button').click();
          return page.locator('mui-button button').textContent();
        },
        { timeout: 10_000, interval: 300 },
      )
      .toMatch(/Deferred [1-9]/);

    expect(problems.filter((p) => !/favicon/.test(p))).toEqual([]);
    expect(
      await page.evaluate(() => (window as unknown as { __badFrames: number }).__badFrames),
    ).toBe(0);
    await context.close();
  });
});

describe('/client', () => {
  it('stays client-rendered: React appears after load, without errors', async () => {
    const { context, page, problems } = await open('/client');
    await page.waitForFunction(() => document.querySelector('mui-button button') !== null);

    expect(problems.filter((p) => !/favicon/.test(p))).toEqual([]);
    expect(await page.locator('[data-nri-ssr]').count()).toBe(0);
    await context.close();
  });
});
