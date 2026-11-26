import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { Loudness } from '../../examples/loudness';
import loudnessSource from '../../examples/loudness.ts?raw';
import { SendButton } from '../../examples/send-button';
import sendButtonSource from '../../examples/send-button.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const iconsTemplate = `<app-send-button [label]="label" [startIcon]="startIcon" [endIcon]="endIcon" />`;
const formatTemplate = `<app-loudness [value]="value" [unit]="unit" />`;

interface IconArgs {
  label: string;
  startIcon: boolean;
  endIcon: boolean;
}

interface FormatArgs {
  value: number;
  unit: string;
}

const meta: Meta = {
  title: 'Content/Slots and render props',
  decorators: [
    moduleMetadata({ imports: [SendButton, Loudness] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `<ng-template reactSlot="startIcon">` passes Angular components as `ReactNode` props. */
export const NamedSlots: StoryObj<IconArgs> = {
  args: { label: 'Send', startIcon: true, endIcon: false },
  argTypes: {
    label: { control: 'text' },
    startIcon: { control: 'boolean' },
    endIcon: { control: 'boolean' },
  },
  render: (args) => ({ props: args, template: iconsTemplate }),
  parameters: sourceCode({ 'send-button.ts': sendButtonSource, 'usage.html': iconsTemplate }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: 'Send' });
    await expect(button.querySelector('.MuiButton-startIcon [data-icon=save]')).not.toBeNull();
    await expect(button.querySelector('.MuiButton-endIcon')).toBeNull();

    await updateArgs(ctx, { startIcon: false, endIcon: true, label: 'Send now' });
    await waitFor(() =>
      expect(button.querySelector('.MuiButton-endIcon [data-icon=send]')).not.toBeNull(),
    );
    await expect(button.querySelector('.MuiButton-startIcon')).toBeNull();
    await expect(button).toHaveTextContent('Send now');
    await expect(canvas.getByRole('button')).toBe(button);
  },
};

/** With `reactSlotParams`, the template is a render prop: here MUI Slider's `valueLabelFormat`. */
export const RenderProp: StoryObj<FormatArgs> = {
  args: { value: 60, unit: 'dB' },
  argTypes: { value: { control: 'number' }, unit: { control: 'text' } },
  render: (args) => ({ props: args, template: formatTemplate }),
  parameters: sourceCode({ 'loudness.ts': loudnessSource, 'usage.html': formatTemplate }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const label = await waitFor(() => {
      const found = ctx.canvasElement.querySelector('.MuiSlider-valueLabelLabel');
      if (!found) throw new Error('no value label');
      return found;
    });
    await waitFor(() => expect(label).toHaveTextContent(/60\s*dB/));
    await expect(label.querySelector('b')).toHaveTextContent('60');

    await updateArgs(ctx, { value: 80, unit: 'phon' });
    await waitFor(() => expect(label).toHaveTextContent(/80\s*phon/));
    await expect(canvas.getByRole('slider', { name: 'Loudness' })).toHaveAttribute(
      'aria-valuenow',
      '80',
    );
  },
};
