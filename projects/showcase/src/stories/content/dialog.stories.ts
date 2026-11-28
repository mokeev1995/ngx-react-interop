import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import dialogSource from '../../bridges/mui/dialog.ts?raw';
import { DeleteDialog } from '../../examples/delete-dialog';
import deleteDialogSource from '../../examples/delete-dialog.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-delete-dialog [item]="item" />`;

interface Args {
  item: string;
}

const meta: Meta<Args> = {
  title: 'Content/Dialog (portal to body)',
  decorators: [
    moduleMetadata({ imports: [DeleteDialog] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * MUI renders the dialog in a portal at the end of `<body>`. Angular content and nested bridges
 * go with it and keep the theme and their bindings.
 */
export const DeleteConfirmation: StoryObj<Args> = {
  args: { item: 'Quarterly report' },
  argTypes: { item: { control: 'text' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'delete-dialog.ts': deleteDialogSource,
    'mui-dialog.ts': dialogSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const body = within(ctx.canvasElement.ownerDocument.body);
    await userEvent.click(await canvas.findByRole('button', { name: t('deleteDialog.open') }));

    const dialog = await body.findByRole('dialog');
    await expect(ctx.canvasElement.contains(dialog)).toBe(false);
    const title = within(dialog).getByRole('heading');
    await expect(title).toHaveTextContent(t('deleteDialog.title', { item: 'Quarterly report' }));

    await updateArgs(ctx, { item: 'Draft' });
    await waitFor(() =>
      expect(title).toHaveTextContent(t('deleteDialog.title', { item: 'Draft' })),
    );

    await userEvent.click(within(dialog).getByRole('button', { name: t('deleteDialog.cancel') }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};

/** The same dialog in Russian: the language comes from the toolbar's `locale` global. */
export const DeleteConfirmationRussian: StoryObj<Args> = {
  ...DeleteConfirmation,
  globals: { locale: 'ru' },
  tags: ['!dev'],
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const body = within(ctx.canvasElement.ownerDocument.body);
    await userEvent.click(await canvas.findByRole('button', { name: 'Удалить…' }));
    const dialog = await body.findByRole('dialog');
    await expect(within(dialog).getByRole('heading')).toHaveTextContent(
      'Удалить «Quarterly report»?',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Отмена' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};
