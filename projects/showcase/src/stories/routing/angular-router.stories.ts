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
import { RouterDemo, routerDemoRoutes } from '../../examples/router-demo';
import routerDemoSource from '../../examples/router-demo.ts?raw';
import routerNavSource from '../../examples/router-nav.tsx?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-router-demo [dirty]="dirty" />`;

interface Args {
  dirty: boolean;
}

const meta: Meta<Args> = {
  title: 'Routing/Angular Router in React',
  decorators: [
    moduleMetadata({ imports: [RouterDemo] }),
    applicationConfig({
      // Mock location: the Storybook iframe URL must not change.
      providers: [
        provideReactInterop(muiProviders),
        provideRouter(routerDemoRoutes),
        provideLocationMocks(),
      ],
    }),
  ],
};
export default meta;

/** `AngularLink`, `useAngularLocation` and `useRouteParams` in MUI; a guard cancels navigation. */
export const TabsAndGuard: StoryObj<Args> = {
  args: { dirty: false },
  argTypes: { dirty: { control: 'boolean' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'router-nav.tsx': routerNavSource,
    'router-demo.ts': routerDemoSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const home = await canvas.findByRole('tab', { name: t('router.home') });
    await waitFor(() => expect(home).toHaveAttribute('aria-selected', 'true'));

    await userEvent.click(canvas.getByRole('tab', { name: t('router.product') }));
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent(
        t('router.productCard', { id: 42, color: 'red' }),
      ),
    );
    await expect(canvas.getByRole('tab', { name: t('router.product') })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(canvas.getByRole('tab', { name: t('router.editor') }));
    await canvas.findByText(t('router.editorPage'));

    await updateArgs(ctx, { dirty: true });
    await userEvent.click(canvas.getByRole('tab', { name: t('router.home') }));
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(canvas.getByText(t('router.editorPage'))).toBeVisible();
    await expect(canvas.getByRole('tab', { name: t('router.editor') })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await updateArgs(ctx, { dirty: false });
    await userEvent.click(canvas.getByRole('tab', { name: t('router.home') }));
    await canvas.findByText(t('router.homePage'));
  },
};
