import { ErrorHandler } from '@angular/core';
import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { ReactComponentHost, provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { MuiButton } from '../../bridges/mui/button';
import { ErrorLog, ErrorLogView } from '../../examples/error-log';
import errorLogSource from '../../examples/error-log.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { UnstableCard } from '../../examples/unstable-card';
import unstableCardSource from '../../examples/unstable-card.tsx?raw';
import { updateArgs } from '../../testing/update-args';
import { t } from '../../i18n/t';
import { sourceCode } from '../source';

const template = `<react-component [component]="UnstableCard" [props]="{ fail: fail }" />
<mui-button [label]="t('errors.neighbour')" variant="contained" />
<app-error-log />`;

interface Args {
  fail: boolean;
}

const meta: Meta<Args> = {
  title: 'Core/Error handling',
  decorators: [
    moduleMetadata({ imports: [ReactComponentHost, MuiButton, ErrorLogView] }),
    applicationConfig({
      providers: [
        provideReactInterop(muiProviders),
        { provide: ErrorHandler, useExisting: ErrorLog },
      ],
    }),
  ],
};
export default meta;

/**
 * A React render error reaches Angular's `ErrorHandler`. Only the failing bridge is removed; the
 * rest of the shared React tree keeps working. A failed bridge stays empty until it is re-created.
 */
export const RenderError: StoryObj<Args> = {
  args: { fail: false },
  argTypes: { fail: { control: 'boolean' } },
  render: (args) => ({ props: { ...args, UnstableCard, t }, template }),
  parameters: sourceCode({
    'unstable-card.tsx': unstableCardSource,
    'error-log.ts': errorLogSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    await canvas.findByText('Rendering fine');
    const neighbour = canvas.getByRole('button', { name: 'Unaffected neighbour' });
    await expect(canvas.getByRole('list', { name: 'Reported errors' })).toHaveTextContent(
      'No errors',
    );

    await updateArgs(ctx, { fail: true });
    await waitFor(() => expect(canvas.queryByText('Rendering fine')).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole('list', { name: 'Reported errors' })).toHaveTextContent(
        'UnstableCard failed to render',
      ),
    );
    await expect(neighbour).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Unaffected neighbour' })).toBe(neighbour);
  },
};
