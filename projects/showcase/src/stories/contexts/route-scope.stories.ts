import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter } from '@angular/router';
import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import adminPageSource from '../../examples/admin-page.ts?raw';
import { RouteScopes, routes } from '../../examples/route-scopes';
import routeScopesSource from '../../examples/route-scopes.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-route-scopes />`;

const meta: Meta = {
  title: 'Contexts/Route scope',
  decorators: [
    moduleMetadata({ imports: [RouteScopes] }),
    applicationConfig({
      // Mock location: the Storybook iframe URL must not change.
      providers: [provideReactInterop(muiProviders), provideRouter(routes), provideLocationMocks()],
    }),
  ],
};
export default meta;

const background = (element: Element) => getComputedStyle(element).backgroundColor;

/** `provideReactScope()` in a (lazy) route's providers gives that route's bridges React context. */
export const LazyRoute: StoryObj = {
  render: () => ({ template }),
  parameters: sourceCode({
    'route-scopes.ts': routeScopesSource,
    'admin-page.ts': adminPageSource,
    'usage.html': template,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const home = await canvas.findByRole('button', { name: t('home.action') });
    await waitFor(() => expect(background(home)).toBe('rgb(25, 118, 210)'));

    await userEvent.click(canvas.getByRole('link', { name: t('nav.admin') }));
    const admin = await canvas.findByRole('button', { name: t('admin.action') });
    await waitFor(() => expect(background(admin)).toBe('rgb(123, 31, 162)'));

    await userEvent.click(canvas.getByRole('link', { name: t('nav.home') }));
    const homeAgain = await canvas.findByRole('button', { name: t('home.action') });
    await waitFor(() => expect(background(homeAgain)).toBe('rgb(25, 118, 210)'));
  },
};
