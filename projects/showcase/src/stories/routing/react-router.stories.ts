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
import { t } from '../../i18n/t';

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
    await canvas.findByText(t('catalog.startPage'));

    await userEvent.click(canvas.getByRole('link', { name: t('catalog.catalog') }));
    await canvas.findByText(t('catalog.allProducts'));

    await userEvent.click(canvas.getByRole('link', { name: t('catalog.phones') }));
    await canvas.findByText(t('catalog.phonesPage'));
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: t('catalog.phones') })).toHaveClass('Mui-selected'),
    );

    await userEvent.click(canvas.getByRole('link', { name: t('catalog.start') }));
    await canvas.findByText(t('catalog.startPage'));

    await userEvent.click(canvas.getByRole('link', { name: t('catalog.catalog') }));
    await canvas.findByText(t('catalog.allProducts'));
  },
};
