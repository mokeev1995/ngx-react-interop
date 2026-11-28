import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Counter } from '../../examples/counter';
import counterCardSource from '../../examples/counter-card.tsx?raw';
import counterSource from '../../examples/counter.ts?raw';
import { muiProviders } from '../../examples/theme-settings';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-counter [count]="start" />`;

interface Args {
  start: number;
}

const meta: Meta<Args> = {
  title: 'Angular data in React/Signals',
  decorators: [
    moduleMetadata({ imports: [Counter] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

/** `useWritableSignal`: one Angular signal, read and written from Angular and from React. */
export const SharedCounter: StoryObj<Args> = {
  args: { start: 0 },
  argTypes: { start: { control: 'number' } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'counter.ts': counterSource,
    'counter-card.tsx': counterCardSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const reactCount = await canvas.findByLabelText('React count');
    const angularCount = canvas.getByLabelText('Angular count');

    await userEvent.click(canvas.getByRole('button', { name: t('counter.reactPlus') }));
    await waitFor(() => expect(angularCount).toHaveTextContent('1'));

    await userEvent.click(canvas.getByRole('button', { name: t('counter.angularPlus') }));
    await waitFor(() => expect(reactCount).toHaveTextContent('2'));

    await updateArgs(ctx, { start: 10 });
    await waitFor(() => expect(reactCount).toHaveTextContent('10'));
    await expect(angularCount).toHaveTextContent('10');
    await expect(canvas.getByLabelText('React count')).toBe(reactCount);
  },
};
