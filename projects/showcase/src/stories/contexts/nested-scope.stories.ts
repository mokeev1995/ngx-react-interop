import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { ThemedSection } from '../../examples/themed-section';
import themedSectionSource from '../../examples/themed-section.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-themed-section [mode]="mode" [accent]="accent" />`;

interface Args {
  mode: 'light' | 'dark';
  accent: string;
}

const meta: Meta<Args> = {
  title: 'Contexts/Nested scope',
  decorators: [
    moduleMetadata({ imports: [ThemedSection] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

const background = (element: Element) => getComputedStyle(element).backgroundColor;

/** `<react-scope [providers]>` gives the bridges inside it their own theme over the app theme. */
export const SectionTheme: StoryObj<Args> = {
  args: { mode: 'dark', accent: '#ff9800' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['light', 'dark'] },
    accent: { control: 'color' },
  },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({ 'themed-section.ts': themedSectionSource, 'usage.html': template }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const app = await canvas.findByRole('button', { name: t('themed.app') });
    const section = await canvas.findByRole('button', { name: t('themed.section') });
    await waitFor(() => expect(background(app)).toBe('rgb(25, 118, 210)'));
    await waitFor(() => expect(background(section)).toBe('rgb(255, 152, 0)'));

    await updateArgs(ctx, { accent: '#2e7d32' });
    await waitFor(() => expect(background(section)).toBe('rgb(46, 125, 50)'));
    await expect(background(app)).toBe('rgb(25, 118, 210)');
    await expect(canvas.getByRole('button', { name: t('themed.section') })).toBe(section);
  },
};
