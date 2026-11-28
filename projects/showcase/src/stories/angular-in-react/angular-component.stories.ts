import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import priceTagSource from '../../examples/price-tag.ts?raw';
import { Product } from '../../examples/product';
import productCardSource from '../../examples/product-card.tsx?raw';
import productSource from '../../examples/product.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-product [name]="name" [price]="price" />`;

interface Args {
  name: string;
  price: number;
}

const meta: Meta<Args> = {
  title: 'Angular in React/AngularComponent',
  decorators: [
    moduleMetadata({ imports: [Product] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * React code renders an Angular component with `<AngularComponent>`: inputs update in place,
 * outputs call React callbacks, and bridges inside it still get the React context.
 */
export const PriceTag: StoryObj<Args> = {
  args: { name: 'Noise-cancelling headphones', price: 200 },
  argTypes: { name: { control: 'text' }, price: { control: 'number' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'product-card.tsx': productCardSource,
    'price-tag.ts': priceTagSource,
    'product.ts': productSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const price = await canvas.findByText('$200.00');
    // The chip is a bridge inside the Angular component: it mounts one render later.
    const chip = await canvas.findByText(t('price.chip'));
    await expect(chip.closest('.MuiChip-root')).toHaveClass('MuiChip-colorPrimary');

    await userEvent.click(canvas.getByRole('button', { name: t('price.apply') }));
    await waitFor(() => expect(canvas.getByLabelText('React state')).toHaveTextContent('SAVE10'));
    await expect(price).toHaveTextContent('$180.00');

    await updateArgs(ctx, { price: 300 });
    await waitFor(() => expect(price).toHaveTextContent('$270.00'));
    await expect(canvas.getByText('$270.00')).toBe(price);
  },
};
