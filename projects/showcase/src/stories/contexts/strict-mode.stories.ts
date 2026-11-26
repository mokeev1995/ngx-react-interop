import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Volume } from '../../examples/volume';
import { MuiButton } from '../../bridges/mui/button';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const appConfig = `export const appConfig: ApplicationConfig = {
  providers: [provideReactInterop(muiProviders, withStrictMode())],
};`;

const template = `<mui-button [label]="label" variant="outlined" (clicked)="onClicked($event)" />
<app-volume [value]="40" />`;

interface Args {
  label: string;
  onClicked: (event: MouseEvent) => void;
}

const meta: Meta<Args> = {
  title: 'Contexts/Strict mode',
  decorators: [
    moduleMetadata({ imports: [MuiButton, Volume] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders, withStrictMode())] }),
  ],
};
export default meta;

/** `withStrictMode()` wraps the shared tree in `<StrictMode>`: bridges work unchanged. */
export const Enabled: StoryObj<Args> = {
  args: { label: 'Strict', onClicked: fn() },
  argTypes: { label: { control: 'text' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({ 'app.config.ts': appConfig, 'usage.html': template }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: 'Strict' });
    await userEvent.click(button);
    await expect(ctx.args.onClicked).toHaveBeenCalledOnce();

    const slider = canvas.getByRole('slider', { name: 'Volume' });
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('41'));

    await updateArgs(ctx, { label: 'Still strict' });
    await waitFor(() => expect(button).toHaveTextContent('Still strict'));
    await expect(canvas.getAllByRole('button')[0]).toBe(button);
  },
};
