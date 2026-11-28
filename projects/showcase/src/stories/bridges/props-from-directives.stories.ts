import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { MuiBusy } from '../../bridges/mui/busy';
import busySource from '../../bridges/mui/busy.ts?raw';
import { MuiButton } from '../../bridges/mui/button';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { t } from '../../i18n/t';
import { sourceCode } from '../source';

const template = `<mui-button [label]="t('busy.label')" variant="contained" [muiBusy]="busy" />`;

interface Args {
  busy: boolean;
}

const meta: Meta<Args> = {
  title: 'Bridges/Props from directives',
  decorators: [
    moduleMetadata({ imports: [MuiButton, MuiBusy] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** A directive adds MUI's `loading` prop with `contributeReactProps()`; the bridge is unchanged. */
export const Loading: StoryObj<Args> = {
  args: { busy: false },
  argTypes: { busy: { control: 'boolean' } },
  render: (args) => ({ props: { ...args, t }, template }),
  parameters: sourceCode({ 'mui-busy.ts': busySource, 'usage.html': template }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: t('busy.label') });
    await expect(button).toBeEnabled();

    await updateArgs(ctx, { busy: true });
    await waitFor(() => expect(button).toBeDisabled());
    await expect(button).toHaveClass('MuiButton-loading');
    await expect(canvas.getByRole('button')).toBe(button);
  },
};
