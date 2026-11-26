import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { MuiButton } from '../../bridges/mui/button';
import buttonSource from '../../bridges/mui/button.ts?raw';
import { MuiChip } from '../../bridges/mui/chip';
import chipSource from '../../bridges/mui/chip.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const buttonTemplate = `<mui-button
  [label]="label"
  [variant]="variant"
  [color]="color"
  [size]="size"
  [disabled]="disabled"
  (clicked)="onClicked($event)"
/>`;

const chipTemplate = `<mui-chip
  [label]="label"
  [color]="color"
  [deletable]="deletable"
  (deleted)="onDeleted($event)"
/>`;

interface ButtonArgs {
  label: string;
  variant: 'text' | 'outlined' | 'contained';
  color: 'primary' | 'secondary' | 'success' | 'error';
  size: 'small' | 'medium' | 'large';
  disabled: boolean;
  onClicked: (event: MouseEvent) => void;
}

interface ChipArgs {
  label: string;
  color: 'default' | 'primary' | 'secondary';
  deletable: boolean;
  onDeleted: (event: Event) => void;
}

const meta: Meta = {
  title: 'Bridges/Inputs and outputs',
  decorators: [
    moduleMetadata({ imports: [MuiButton, MuiChip] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** Signal inputs become props; the `clicked` output becomes MUI's `onClick`. */
export const Button: StoryObj<ButtonArgs> = {
  args: {
    label: 'Save',
    variant: 'contained',
    color: 'primary',
    size: 'medium',
    disabled: false,
    onClicked: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    disabled: { control: 'boolean' },
    variant: { control: 'inline-radio', options: ['text', 'outlined', 'contained'] },
    color: { control: 'select', options: ['primary', 'secondary', 'success', 'error'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
  render: (args) => ({ props: args, template: buttonTemplate }),
  parameters: sourceCode({ 'mui-button.ts': buttonSource, 'usage.html': buttonTemplate }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: 'Save' });
    await expect(button).toHaveClass('MuiButton-contained');

    await userEvent.click(button);
    await expect(ctx.args.onClicked).toHaveBeenCalledOnce();

    await updateArgs(ctx, { label: 'Saved', variant: 'outlined', disabled: true });
    await waitFor(() => expect(button).toHaveTextContent('Saved'));
    await expect(button).toHaveClass('MuiButton-outlined');
    await expect(button).toBeDisabled();
    await expect(canvas.getByRole('button')).toBe(button);
  },
};

/** An output passed conditionally: MUI shows the delete icon only when `onDelete` is set. */
export const Chip: StoryObj<ChipArgs> = {
  args: { label: 'Angular', color: 'primary', deletable: true, onDeleted: fn() },
  argTypes: {
    label: { control: 'text' },
    deletable: { control: 'boolean' },
    color: { control: 'inline-radio', options: ['default', 'primary', 'secondary'] },
  },
  render: (args) => ({ props: args, template: chipTemplate }),
  parameters: sourceCode({ 'mui-chip.ts': chipSource, 'usage.html': chipTemplate }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const chip = await canvas.findByRole('button', { name: 'Angular' });
    const deleteIcon = chip.querySelector('.MuiChip-deleteIcon');
    await expect(deleteIcon).not.toBeNull();

    await userEvent.click(deleteIcon as Element);
    await expect(ctx.args.onDeleted).toHaveBeenCalledOnce();

    await updateArgs(ctx, { label: 'React' });
    await waitFor(() => expect(chip).toHaveTextContent('React'));
    await expect(canvas.getByRole('button', { name: 'React' })).toBe(chip);

    // Without onDelete MUI renders a plain <div> instead of a button, so React replaces the node.
    await updateArgs(ctx, { deletable: false });
    await waitFor(() => expect(canvas.queryByRole('button', { name: 'React' })).toBeNull());
    await expect(canvas.getByText('React').closest('.MuiChip-root')).not.toBeNull();
    await expect(ctx.canvasElement.querySelector('.MuiChip-deleteIcon')).toBeNull();
  },
};
