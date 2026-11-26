import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import buttonSource from '../../bridges/mui/button.ts?raw';
import { CartButton } from '../../examples/cart-button';
import cartButtonSource from '../../examples/cart-button.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';

const template = `<app-cart-button [label]="label" />`;

interface Args {
  label: string;
}

const meta: Meta<Args> = {
  title: 'Content/Children (ng-content)',
  decorators: [
    moduleMetadata({ imports: [CartButton] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** Projected Angular content becomes `children`; its bindings, signals and `@if` stay live. */
export const ButtonContent: StoryObj<Args> = {
  args: { label: 'Add to cart' },
  argTypes: { label: { control: 'text' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'cart-button.ts': cartButtonSource,
    'mui-button.ts': buttonSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const button = await canvas.findByRole('button', { name: 'Add to cart' });
    await expect(button.querySelector('strong')).toBeNull();

    await userEvent.click(button);
    await userEvent.click(button);
    await waitFor(() => expect(button.querySelector('strong')).toHaveTextContent('(2)'));

    await updateArgs(ctx, { label: 'Buy' });
    await waitFor(() => expect(button).toHaveTextContent(/^Buy\s*\(2\)$/));
    await expect(canvas.getByRole('button')).toBe(button);
  },
};
