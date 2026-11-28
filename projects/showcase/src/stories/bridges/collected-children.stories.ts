import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import tabsSource from '../../bridges/mui/tabs.ts?raw';
import { MailTabs } from '../../examples/mail-tabs';
import mailTabsSource from '../../examples/mail-tabs.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { t } from '../../i18n/t';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const template = `<app-mail-tabs [showArchive]="showArchive" />`;

interface Args {
  showArchive: boolean;
}

const meta: Meta<Args> = {
  title: 'Bridges/Collected children',
  decorators: [
    moduleMetadata({ imports: [MailTabs] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * MUI `Tabs` clones its `Tab` children. Each `mui-tab` computes its props with `injectReactProps()`
 * and does not render; `mui-tabs` collects them with `contentChildren()` and renders the `Tab`s.
 */
export const Tabs: StoryObj<Args> = {
  args: { showArchive: false },
  argTypes: { showArchive: { control: 'boolean' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'mui-tabs.ts': tabsSource,
    'mail-tabs.ts': mailTabsSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const tablist = await canvas.findByRole('tablist', { name: t('mailTabs.label') });
    await expect(within(tablist).getAllByRole('tab')).toHaveLength(2);
    await expect(canvas.getByRole('tab', { name: t('mailTabs.inbox') })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(canvas.getByRole('tab', { name: t('mailTabs.sent') }));
    await waitFor(() =>
      expect(canvas.getByRole('tab', { name: t('mailTabs.sent') })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('sent');

    await updateArgs(ctx, { showArchive: true });
    await waitFor(() => expect(within(tablist).getAllByRole('tab')).toHaveLength(3));
    await expect(canvas.getByRole('tablist')).toBe(tablist);
  },
};
