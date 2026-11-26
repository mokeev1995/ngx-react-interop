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
import catalogAppSource from '../../examples/catalog-app.tsx?raw';
import { CatalogShell, catalogRoutes } from '../../examples/catalog-shell';
import catalogShellSource from '../../examples/catalog-shell.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { sourceCode } from '../source';

const template = `<app-catalog-shell />`;

const meta: Meta = {
  title: 'Routing/React Router',
  decorators: [
    moduleMetadata({ imports: [CatalogShell] }),
    applicationConfig({
      providers: [
        provideReactInterop(muiProviders),
        provideRouter(catalogRoutes),
        provideLocationMocks(),
      ],
    }),
  ],
};
export default meta;

/** A React Router sub-app on an Angular wildcard route, navigating through the Angular router. */
export const SubApp: StoryObj = {
  render: () => ({ template }),
  parameters: sourceCode({
    'catalog-app.tsx': catalogAppSource,
    'catalog-shell.ts': catalogShellSource,
    'usage.html': template,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText('Start page (Angular)');

    await userEvent.click(canvas.getByRole('link', { name: 'Catalog' }));
    await canvas.findByText('All products');

    await userEvent.click(canvas.getByRole('link', { name: 'Phones' }));
    await canvas.findByText('Phones catalog');
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Phones' })).toHaveClass('Mui-selected'),
    );

    await userEvent.click(canvas.getByRole('link', { name: 'Start' }));
    await canvas.findByText('Start page (Angular)');

    await userEvent.click(canvas.getByRole('link', { name: 'Catalog' }));
    await canvas.findByText('All products');
  },
};
