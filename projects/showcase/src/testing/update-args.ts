import type { StoryContext } from '@storybook/angular-vite';
import {
  RESET_STORY_ARGS,
  STORY_FINISHED,
  STORY_RENDER_PHASE_CHANGED,
  STORY_ARGS_UPDATED,
  UPDATE_STORY_ARGS,
} from 'storybook/internal/core-events';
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
      dirtyStories.add(context.id);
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

/** Stories whose args differ from the initial ones (set by `updateArgs` or taken from the URL). */
const dirtyStories = new Set<string>();

/**
 * Global `beforeEach`: remembers that a story starts with args that differ from the initial ones
 * (the Storybook manager keeps changed args in the URL).
 */
export function trackStartArgs<TArgs>(context: StoryContext<TArgs>): void {
  resetArgsWhenStoryFinishes();
  const args = context.args as Record<string, unknown>;
  const initialArgs = context.initialArgs as Record<string, unknown>;
  if (
    Object.keys(initialArgs).some((n) => JSON.stringify(args[n]) !== JSON.stringify(initialArgs[n]))
  ) {
    dirtyStories.add(context.id);
  }
}

interface RenderPhase {
  readonly storyId: string;
  readonly newPhase: string;
}

let listening = false;
/**
 * A `play` function changes args (`updateArgs`) and the Storybook manager keeps changed args in
 * the URL, so reloading the page or coming back to the link would start the story with the
 * changed args and fail the first assertion. When the `play` function of a story has finished, this
 * resets the args, and with them the URL and the Controls panel. Registered by the first `trackStartArgs`
 * call (the preview does not exist yet when `preview.ts` is evaluated).
 * The preview applies a reset only after the render finished, so it cannot be done before `play`
 * without breaking it, and `afterEach` is no use: it also runs after every args re-render.
 * Only in a real preview: test runs always start from the initial args.
 */
function resetArgsWhenStoryFinishes(): void {
  if (listening || !('__STORYBOOK_PREVIEW__' in globalThis)) return;
  listening = true;
  const channel = addons.getChannel();
  const played = new Set<string>();
  channel.on(STORY_RENDER_PHASE_CHANGED, ({ storyId, newPhase }: RenderPhase) => {
    if (newPhase === 'played') played.add(storyId);
  });
  // `storyFinished` also follows every args re-render made by `play` itself, so a reset is only
  // safe once `play` has finished (phase `played`) or has failed.
  channel.on(STORY_FINISHED, ({ storyId, status }: { storyId: string; status: string }) => {
    if ((played.delete(storyId) || status !== 'success') && dirtyStories.delete(storyId)) {
      channel.emit(RESET_STORY_ARGS, { storyId });
    }
  });
}
