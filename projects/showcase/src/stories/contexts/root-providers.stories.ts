import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { MuiButton } from '../../bridges/mui/button';
import { MuiChip } from '../../bridges/mui/chip';
import { ThemeControls } from '../../examples/theme-controls';
import { muiProviders } from '../../examples/theme-settings';
import themeSettingsSource from '../../examples/theme-settings.ts?raw';
import { updateArgs } from '../../testing/update-args';
import { t } from '../../i18n/t';
import { sourceCode } from '../source';

const appConfig = `export const appConfig: ApplicationConfig = {
  providers: [provideReactInterop(muiProviders)],
};`;

const template = `<app-theme-controls [mode]="mode" [primary]="primary">
  <mui-button [label]="t('theme.button')" variant="contained" />
  <mui-chip [label]="t('theme.chip')" color="primary" />
</app-theme-controls>`;

interface Args {
  mode: 'light' | 'dark';
  primary: string;
}

const meta: Meta<Args> = {
  title: 'Contexts/Root providers',
  decorators: [
    moduleMetadata({ imports: [ThemeControls, MuiButton, MuiChip] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * One `ThemeProvider` for every bridge, declared once in the app config. The theme comes from
 * Angular signals: changing them re-renders the provider, bridges keep their state.
 */
export const Theme: StoryObj<Args> = {
  args: { mode: 'light', primary: '#1976d2' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['light', 'dark'] },
    primary: { control: 'color' },
  },
  render: (args) => ({ props: { ...args, t }, template }),
  parameters: sourceCode({
    'theme-settings.ts': themeSettingsSource,
    'app.config.ts': appConfig,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: t('theme.button') });
    const chip = canvas.getByText(t('theme.chip')).closest('.MuiChip-root') as HTMLElement;
    await expect(getComputedStyle(button).backgroundColor).toBe('rgb(25, 118, 210)');
    await expect(getComputedStyle(chip).backgroundColor).toBe('rgb(25, 118, 210)');

    await updateArgs(ctx, { primary: '#9c27b0', mode: 'dark' });
    await waitFor(() => expect(getComputedStyle(button).backgroundColor).toBe('rgb(156, 39, 176)'));
    // MUI animates colors, so wait for the transitions to finish.
    await waitFor(() => expect(getComputedStyle(chip).backgroundColor).toBe('rgb(156, 39, 176)'));
    await waitFor(() =>
      expect(getComputedStyle(document.body).backgroundColor).toBe('rgb(18, 18, 18)'),
    );
    await expect(canvas.getByRole('button', { name: t('theme.button') })).toBe(button);
  },
};
