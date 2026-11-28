import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import listSource from '../../bridges/mui/list.ts?raw';
import radioSource from '../../bridges/mui/radio.ts?raw';
import { Folders } from '../../examples/folders';
import foldersSource from '../../examples/folders.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-folders [dense]="dense" [sort]="sort" />`;

interface Args {
  dense: boolean;
  sort: 'date' | 'sender';
}

const meta: Meta<Args> = {
  title: 'Content/Nested bridges',
  decorators: [
    moduleMetadata({ imports: [Folders] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * Bridges inside a bridge render inside its React tree, so they get its React context:
 * `List` → `ListItemButton` (`dense`), `RadioGroup` → `Radio` (name, value, onChange).
 */
export const ListAndRadioGroup: StoryObj<Args> = {
  args: { dense: true, sort: 'date' },
  argTypes: {
    dense: { control: 'boolean' },
    sort: { control: 'inline-radio', options: ['date', 'sender'] },
  },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'folders.ts': foldersSource,
    'mui-list.ts': listSource,
    'mui-radio.ts': radioSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const drafts = await canvas.findByRole('button', { name: t('folders.drafts') });
    await expect(drafts).toHaveClass('MuiListItemButton-dense');

    await updateArgs(ctx, { sort: 'sender' });
    await waitFor(() =>
      expect(canvas.getByRole('radio', { name: t('folders.sender') })).toBeChecked(),
    );

    await userEvent.click(drafts);
    await userEvent.click(canvas.getByRole('radio', { name: t('folders.date') }));
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent(
        t('folders.state', {
          selected: 'Drafts',
          sort: 'date',
        }),
      ),
    );
    await expect(drafts).toHaveClass('Mui-selected');

    await updateArgs(ctx, { dense: false });
    await waitFor(() => expect(drafts).not.toHaveClass('MuiListItemButton-dense'));
    await expect(canvas.getByRole('button', { name: t('folders.drafts') })).toBe(drafts);
  },
};
