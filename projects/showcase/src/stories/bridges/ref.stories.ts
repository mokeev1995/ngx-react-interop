import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, within } from 'storybook/test';
import { MuiButton } from '../../bridges/mui/button';
import buttonSource from '../../bridges/mui/button.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { t } from '../../i18n/t';
import { sourceCode } from '../source';

const template = `<mui-button #save [label]="t('ref.label')" variant="contained" />
<button type="button" (click)="save.react.ref()?.focus()">{{ t('ref.focus') }}</button>`;

const meta: Meta = {
  title: 'Bridges/Ref',
  decorators: [
    moduleMetadata({ imports: [MuiButton] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `react.ref()` is the React ref (here the MUI button's DOM node) for imperative APIs. */
export const Focus: StoryObj = {
  render: () => ({ props: { t }, template }),
  parameters: sourceCode({ 'mui-button.ts': buttonSource, 'usage.html': template }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const muiButton = await canvas.findByRole('button', { name: 'Save' });

    await userEvent.click(canvas.getByRole('button', { name: 'Focus the MUI button' }));

    await expect(muiButton).toHaveFocus();
  },
};
