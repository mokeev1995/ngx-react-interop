import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ServerOutput } from '../../examples/server-output';
import prerendered from './fixtures/prerendered.html?raw';
import product1 from './fixtures/product-1.html?raw';
import serverOutputSource from '../../examples/server-output.ts?raw';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import serverConfigSource from '../../../../ssr-app/src/app/app.config.server.ts?raw';
import serverRoutesSource from '../../../../ssr-app/src/app/app.routes.server.ts?raw';
import { t } from '../../i18n/t';

const template = `<app-server-output [html]="html" />`;

/** Real prerendered output of `ssr-app`; regenerate with `UPDATE_SSR_FIXTURES=1 npm run test:ssr`. */
const pages = { prerendered, 'product-1': product1 } as const;

interface Args {
  page: keyof typeof pages;
}

const meta: Meta<Args> = {
  title: 'SSR/Server output',
  decorators: [moduleMetadata({ imports: [ServerOutput] })],
};
export default meta;

const iframeDocument = async (canvasElement: HTMLElement) => {
  const frame = await within(canvasElement).findByTitle(/Server-rendered page|отрендеренная/);
  const iframe = frame as HTMLIFrameElement;
  await waitFor(() => expect(iframe.contentDocument?.body.childElementCount).toBeGreaterThan(0));
  return { iframe, doc: iframe.contentDocument as Document };
};

/**
 * The HTML of a prerendered page: React markup (an MUI button, a dark `<react-scope>`, a list)
 * that is there before any JavaScript runs. `provideReactInteropServer()` produces it.
 */
export const Prerendered: StoryObj<Args> = {
  args: { page: 'prerendered' },
  argTypes: { page: { control: 'select', options: ['prerendered', 'product-1'] } },
  render: (args) => ({ props: { html: pages[args.page] }, template }),
  parameters: sourceCode({
    'app.config.server.ts': serverConfigSource,
    'app.routes.server.ts': serverRoutesSource,
    'server-output.ts': serverOutputSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const { iframe, doc } = await iframeDocument(ctx.canvasElement);
    await expect(doc.querySelector('.MuiButton-root')).toHaveTextContent('Clicked 0');

    await updateArgs(ctx, { page: 'product-1' });
    await waitFor(() =>
      expect((iframe.contentDocument as Document).querySelector('.product-id')).toHaveTextContent(
        'Product 1',
      ),
    );
    // The same iframe element: the story updated in place.
    await expect(within(ctx.canvasElement).getByTitle(t('ssr.iframeTitle'))).toBe(iframe);
  },
};

/** The same story in Russian: the caption follows the toolbar's language. */
export const PrerenderedRussian: StoryObj<Args> = {
  ...Prerendered,
  globals: { locale: 'ru' },
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText(/Ответ сервера/)).toBeVisible();
    const { doc } = await iframeDocument(canvasElement);
    await expect(doc.querySelector('.MuiButton-root')).toHaveTextContent('Clicked 0');
  },
};
