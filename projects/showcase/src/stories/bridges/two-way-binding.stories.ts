import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import sliderSource from '../../bridges/mui/slider.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { Volume } from '../../examples/volume';
import volumeSource from '../../examples/volume.ts?raw';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const template = `<app-volume [value]="value" [min]="min" [max]="max" [step]="step" />`;

interface Args {
  value: number;
  min: number;
  max: number;
  step: number;
}

const meta: Meta<Args> = {
  title: 'Bridges/Two-way binding (model)',
  decorators: [
    moduleMetadata({ imports: [Volume] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `model()` is a prop and `[(value)]` works: MUI `onChange(event, value)` sets the model. */
export const Slider: StoryObj<Args> = {
  args: { value: 30, min: 0, max: 100, step: 1 },
  argTypes: {
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
  },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'mui-slider.ts': sliderSource,
    'volume.ts': volumeSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const slider = await canvas.findByRole('slider', { name: 'Volume' });
    const angularValue = canvas.getByRole('status');
    await expect(slider).toHaveAttribute('aria-valuenow', '30');

    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(angularValue).toHaveTextContent('31'));

    await updateArgs(ctx, { value: 50, step: 10 });
    await waitFor(() => expect(slider).toHaveAttribute('aria-valuenow', '50'));
    await expect(canvas.getByRole('slider')).toBe(slider);
    await expect(angularValue).toHaveTextContent('50');

    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(angularValue).toHaveTextContent('60'));
  },
};
