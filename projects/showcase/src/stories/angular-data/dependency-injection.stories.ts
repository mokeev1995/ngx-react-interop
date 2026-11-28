import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import snackbarSource from '../../examples/notification-snackbar.tsx?raw';
import { NotifierDemo } from '../../examples/notifier';
import notifierSource from '../../examples/notifier.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-notifier-demo [message]="message" />`;

interface Args {
  message: string;
}

const meta: Meta<Args> = {
  title: 'Angular data in React/Dependency injection',
  decorators: [
    moduleMetadata({ imports: [NotifierDemo] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * `useInject` resolves services and tokens from the bridge's element injector, so React sees the
 * `Notifier` provided by the Angular component around it.
 */
export const Snackbar: StoryObj<Args> = {
  args: { message: 'Saved' },
  argTypes: { message: { control: 'text' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'notifier.ts': notifierSource,
    'notification-snackbar.tsx': snackbarSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const notify = await canvas.findByRole('button', { name: t('notifier.notify') });
    await expect(canvas.queryByText(new RegExp(`${t('notifier.title')}:`))).toBeNull();

    await userEvent.click(notify);
    const snackbar = await canvas.findByText(`${t('notifier.title')}: Saved`);

    await updateArgs(ctx, { message: 'Published' });
    await userEvent.click(notify);
    await waitFor(() => expect(snackbar).toHaveTextContent(`${t('notifier.title')}: Published`));
    await expect(canvas.getByText(`${t('notifier.title')}: Published`)).toBe(snackbar);
  },
};
