import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { StatusChip } from '../../examples/status-chip';
import statusChipSource from '../../examples/status-chip.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const template = `<app-status-chip [label]="label" [color]="color" />`;

interface Args {
  label: string;
  color: 'default' | 'primary' | 'secondary' | 'success';
}

const meta: Meta<Args> = {
  title: 'Bridges/Ad-hoc react-component',
  decorators: [
    moduleMetadata({ imports: [StatusChip] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** Any React component, without a bridge class: `<react-component [component] [props]>`. */
export const Chip: StoryObj<Args> = {
  args: { label: 'No bridge needed', color: 'success' },
  argTypes: {
    label: { control: 'text' },
    color: { control: 'inline-radio', options: ['default', 'primary', 'secondary', 'success'] },
  },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({ 'status-chip.ts': statusChipSource, 'usage.html': template }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const chip = (await canvas.findByText('No bridge needed')).closest('.MuiChip-root');
    await expect(chip).toHaveClass('MuiChip-colorSuccess');

    await updateArgs(ctx, { label: 'Updated in place', color: 'secondary' });
    await waitFor(() => expect(chip).toHaveTextContent('Updated in place'));
    await expect(chip).toHaveClass('MuiChip-colorSecondary');
    await expect(canvas.getByText('Updated in place').closest('.MuiChip-root')).toBe(chip);
  },
};
