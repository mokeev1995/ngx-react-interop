import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { muiProviders } from '../../examples/theme-settings';
import { UserDirectory } from '../../examples/user-directory';
import userDirectorySource from '../../examples/user-directory.ts?raw';
import userListSource from '../../examples/user-list.tsx?raw';
import { t } from '../../i18n/t';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const template = `<app-user-directory [delay]="delay" [fail]="fail" />`;

interface Args {
  delay: number;
  fail: boolean;
}

const meta: Meta<Args> = {
  title: 'Angular data in React/Resources',
  decorators: [
    moduleMetadata({ imports: [UserDirectory] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `useResource`: loading skeleton, data, errors and reload of an Angular `resource()`. */
export const UserList: StoryObj<Args> = {
  args: { delay: 300, fail: false },
  argTypes: {
    delay: { control: { type: 'number', min: 0, step: 100 } },
    fail: { control: 'boolean' },
  },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'user-directory.ts': userDirectorySource,
    'user-list.tsx': userListSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    await canvas.findByLabelText('Loading users');
    const list = await canvas.findByRole('list', { name: 'Users' });
    await expect(list).toHaveTextContent('Grace Hopper');
    const card = list.closest('.MuiCard-root');

    await updateArgs(ctx, { fail: true });
    await canvas.findByText(t('users.unavailable'), {}, { timeout: 2000 });

    await updateArgs(ctx, { fail: false, delay: 100 });
    await canvas.findByRole('list', { name: 'Users' }, { timeout: 2000 });

    await userEvent.click(canvas.getByRole('button', { name: t('users.reload') }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: t('users.reload') })).toBeEnabled(),
    );
    await expect(canvas.getByRole('list', { name: 'Users' })).toHaveTextContent('Ada Lovelace');
    await expect(canvas.getByRole('list', { name: 'Users' }).closest('.MuiCard-root')).toBe(card);
  },
};
