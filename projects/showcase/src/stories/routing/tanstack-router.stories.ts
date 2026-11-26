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
import { StoreShell, storeRoutes } from '../../examples/tanstack-shell';
import tanstackShellSource from '../../examples/tanstack-shell.ts?raw';
import tanstackAppSource from '../../examples/tanstack-app.tsx?raw';
import { muiProviders } from '../../examples/theme-settings';
import { sourceCode } from '../source';

const template = `<app-store-shell />`;

const meta: Meta = {
  title: 'Routing/TanStack Router',
  decorators: [
    moduleMetadata({ imports: [StoreShell] }),
    applicationConfig({
      providers: [
        provideReactInterop(muiProviders),
        provideRouter(storeRoutes),
        provideLocationMocks(),
      ],
    }),
  ],
};
export default meta;

/** A typed TanStack router on `createAngularHistory()`: tabs are links, a filter is a search param. */
export const SubApp: StoryObj = {
  render: () => ({ template }),
  parameters: sourceCode({
    'tanstack-app.tsx': tanstackAppSource,
    'tanstack-shell.ts': tanstackShellSource,
    'usage.html': template,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText('Start page (Angular)');

    await userEvent.click(canvas.getByRole('link', { name: 'Store' }));
    await canvas.findByText('Welcome to the store');

    await userEvent.click(canvas.getByRole('tab', { name: 'Products' }));
    const list = await canvas.findByRole('list', { name: 'Products' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);

    await userEvent.type(canvas.getByRole('textbox', { name: 'Filter' }), 'ph');
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
    await expect(within(list).getByText('Phone')).toBeVisible();

    await userEvent.click(canvas.getByRole('link', { name: 'Start' }));
    await canvas.findByText('Start page (Angular)');
  },
};
