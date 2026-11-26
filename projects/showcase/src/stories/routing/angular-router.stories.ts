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
    const home = await canvas.findByRole('tab', { name: 'Home' });
    await waitFor(() => expect(home).toHaveAttribute('aria-selected', 'true'));

    await userEvent.click(canvas.getByRole('tab', { name: 'Product 42' }));
    await waitFor(() => expect(canvas.getAllByRole('status')[0]).toHaveTextContent('42'));
    await expect(canvas.getAllByRole('status')[1]).toHaveTextContent('red');
    await expect(canvas.getByRole('tab', { name: 'Product 42' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(canvas.getByRole('tab', { name: 'Editor' }));
    await canvas.findByText(/Editor \(guarded/);

    await updateArgs(ctx, { dirty: true });
    await userEvent.click(canvas.getByRole('tab', { name: 'Home' }));
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(canvas.getByText(/Editor \(guarded/)).toBeVisible();
    await expect(canvas.getByRole('tab', { name: 'Editor' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await updateArgs(ctx, { dirty: false });
    await userEvent.click(canvas.getByRole('tab', { name: 'Home' }));
    await canvas.findByText('Home page (Angular)');
  },
};
