import type { StoryContext } from '@storybook/angular-vite';
import { STORY_ARGS_UPDATED, UPDATE_STORY_ARGS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';

type RenderToCanvas = (renderContext: object, canvasElement: HTMLElement) => Promise<unknown>;

/**
 * Updates story args from a `play` function exactly like the Controls panel does:
 * the story re-renders in place (no remount), so tests can assert that inputs → props reach React
 * without losing component state.
 *
 * - In a real Storybook preview it emits `UPDATE_STORY_ARGS` (the preview owns re-rendering) and
 *   resolves on `STORY_ARGS_UPDATED`, which the preview emits after the re-render.
 * - In `@storybook/addon-vitest` runs there is no preview (the channel is mocked), so the story is
 *   re-rendered with `forceRemount: false`, mirroring the preview. The renderer must be the very
 *   instance that rendered the story, hence it is taken from the project annotations registered by
 *   addon-vitest (importing `@storybook/angular-vite/client/config` directly yields a second copy).
 */
export async function updateArgs<TArgs>(
  context: StoryContext<TArgs>,
  updatedArgs: Partial<TArgs>,
): Promise<void> {
  if ('__STORYBOOK_PREVIEW__' in globalThis) {
    const channel = addons.getChannel();
    await new Promise<void>((resolve) => {
      const onUpdated = ({ storyId }: { storyId: string }) => {
        if (storyId === context.id) {
          channel.off(STORY_ARGS_UPDATED, onUpdated);
          resolve();
        }
      };
      channel.on(STORY_ARGS_UPDATED, onUpdated);
      channel.emit(UPDATE_STORY_ARGS, { storyId: context.id, updatedArgs });
    });
    return;
  }

  const renderToCanvas = (
    globalThis as { globalProjectAnnotations?: { renderToCanvas?: RenderToCanvas } }
  ).globalProjectAnnotations?.renderToCanvas;
  if (!renderToCanvas) {
    throw new Error('updateArgs: no Storybook preview and no project annotations renderer found.');
  }

  Object.assign(context.args as object, updatedArgs);
  const noop = () => undefined;
  await renderToCanvas(
    {
      id: context.id,
      title: context.title,
      name: context.name,
      storyContext: context,
      storyFn: () => context['unboundStoryFn'](context),
      forceRemount: false,
      showMain: noop,
      showError: noop,
      showException: noop,
    },
    context.canvasElement,
  );
}
