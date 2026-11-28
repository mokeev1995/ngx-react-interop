import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import autocompleteSource from '../../bridges/mui/autocomplete.ts?raw';
import { CountryPicker } from '../../examples/country-picker';
import countryPickerSource from '../../examples/country-picker.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-country-picker [showCapitals]="showCapitals" />`;

interface Args {
  showCapitals: boolean;
}

const meta: Meta<Args> = {
  title: 'Content/Option templates',
  decorators: [
    moduleMetadata({ imports: [CountryPicker] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/**
 * Render props that must also spread the component's props (`Autocomplete.renderOption`) use
 * `AngularTemplate` in the bridge's `props` option.
 */
export const Autocomplete: StoryObj<Args> = {
  args: { showCapitals: true },
  argTypes: { showCapitals: { control: 'boolean' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'mui-autocomplete.ts': autocompleteSource,
    'country-picker.ts': countryPickerSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const body = within(ctx.canvasElement.ownerDocument.body);
    const input = await canvas.findByRole('combobox', { name: t('countryPicker.label') });

    await userEvent.click(input);
    const kenya = await body.findByRole('option', { name: /KE\s*Kenya/ });
    await expect(kenya).toHaveTextContent('Nairobi');

    await updateArgs(ctx, { showCapitals: false });
    await waitFor(() =>
      expect(body.getByRole('option', { name: /KE\s*Kenya/ })).not.toHaveTextContent('Nairobi'),
    );

    await userEvent.click(body.getByRole('option', { name: /KE\s*Kenya/ }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Kenya'));
    await expect(input).toHaveValue('Kenya');
  },
};
