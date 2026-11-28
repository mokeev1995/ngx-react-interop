import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { provideReactInterop } from 'ngx-react-interop';
import { expect, waitFor, within } from 'storybook/test';
import { muiProviders } from '../../examples/theme-settings';
import { Upload } from '../../examples/upload';
import uploadProgressSource from '../../examples/upload-progress.tsx?raw';
import uploadSource from '../../examples/upload.ts?raw';
import { updateArgs } from '../../testing/update-args';
import { sourceCode } from '../source';
import { t } from '../../i18n/t';

const template = `<app-upload [period]="period" />`;

interface Args {
  period: number;
}

const meta: Meta<Args> = {
  title: 'Angular data in React/Observables',
  decorators: [
    moduleMetadata({ imports: [Upload] }),
    applicationConfig({ providers: [provideReactInterop(muiProviders)] }),
  ],
};
export default meta;

const progressOf = (bar: HTMLElement) => Number(bar.getAttribute('aria-valuenow'));

/** `useObservable` with an initial value: a MUI progress bar fed by an RxJS interval. */
export const Progress: StoryObj<Args> = {
  args: { period: 100 },
  argTypes: { period: { control: { type: 'number', min: 50, step: 50 } } },
  render: (args) => ({ props: args, template }),
  parameters: sourceCode({
    'upload.ts': uploadSource,
    'upload-progress.tsx': uploadProgressSource,
    'usage.html': template,
  }),
  play: async (ctx) => {
    const canvas = within(ctx.canvasElement);
    const bar = await canvas.findByRole('progressbar', { name: t('busy.label') });
    await waitFor(() => expect(progressOf(bar)).toBeGreaterThanOrEqual(20));

    // A new period is a new Observable: React resubscribes and the upload starts over. The period
    // is long, so the "below 20" state lasts about a second and a slow poll (the interactions
    // panel instruments every call) cannot miss it.
    await updateArgs(ctx, { period: 800 });
    await waitFor(() => expect(progressOf(bar)).toBeLessThan(20), { timeout: 3000 });
    await waitFor(() => expect(progressOf(bar)).toBeGreaterThanOrEqual(20), { timeout: 3000 });
    await expect(canvas.getByRole('progressbar', { name: t('busy.label') })).toBe(bar);
  },
};
