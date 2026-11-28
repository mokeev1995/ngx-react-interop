import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import textFieldSource from '../../bridges/mui/text-field.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { ProfileForm } from '../../examples/profile-form';
import profileSource from '../../examples/profile-form.ts?raw';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-profile-form [disabled]="disabled" />`;

interface Args {
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Forms/Reactive forms',
  decorators: [
    moduleMetadata({ imports: [ProfileForm] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `reactValueAccessor` turns the bridged MUI `TextField` into a `ControlValueAccessor`. */
export const TextField: StoryObj<Args> = {
  args: { disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'mui-text-field.ts': textFieldSource,
    'profile-form.ts': profileSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const input = await canvas.findByLabelText(t('profile.email'));
    await expect(input).toHaveValue('ann@example.com');

    await userEvent.clear(input);
    await userEvent.type(input, 'bob@example.com');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('bob@example.com'));

    await userEvent.tab();
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent(t('profile.touched')));

    await updateArgs(ctx, { disabled: true });
    await waitFor(() => expect(input).toBeDisabled());
    await expect(canvas.getByLabelText(t('profile.email'))).toBe(input);
  },
};
