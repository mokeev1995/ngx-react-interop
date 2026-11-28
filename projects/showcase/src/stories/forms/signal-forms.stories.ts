import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import checkboxSource from '../../bridges/mui/checkbox.ts?raw';
import textFieldSource from '../../bridges/mui/text-field.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { SignupForm } from '../../examples/signup-form';
import signupSource from '../../examples/signup-form.ts?raw';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-signup-form />`;

const meta: Meta = {
  title: 'Forms/Signal Forms',
  decorators: [
    moduleMetadata({ imports: [SignupForm] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** Bridges that implement `FormValueControl` / `FormCheckboxControl` work with `[formField]`. */
export const Signup: StoryObj = {
  render: () => ({ template }),
  parameters: sourceCode({
    'mui-text-field.ts': textFieldSource,
    'mui-checkbox.ts': checkboxSource,
    'signup-form.ts': signupSource,
    'usage.html': template,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = await canvas.findByLabelText(new RegExp(`^${t('signup.name')}`));
    const model = canvas.getByRole('status');

    await userEvent.type(name, 'Al');
    await userEvent.tab();
    await waitFor(() => expect(canvas.getByText(t('signup.minLength'))).toBeVisible());

    await userEvent.type(name, 'ice');
    await waitFor(() => expect(model).toHaveTextContent('Alice|false'));
    await expect(canvas.queryByText(t('signup.minLength'))).toBeNull();

    await userEvent.click(canvas.getByRole('checkbox', { name: t('signup.agree') }));
    await waitFor(() => expect(model).toHaveTextContent('Alice|true'));
  },
};

/** The same form in Russian: labels and validation messages follow the toolbar's language. */
export const SignupRussian: StoryObj = {
  ...Signup,
  globals: { locale: 'ru' },
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = await canvas.findByLabelText(/^Имя/);
    await userEvent.type(name, 'Ал');
    await userEvent.tab();
    await waitFor(() => expect(canvas.getByText('Не менее 3 символов')).toBeVisible());
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Я согласен' }));
  },
};
