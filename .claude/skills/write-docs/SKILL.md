---
name: write-docs
description: Write Storybook stories, MDX guides and TSDoc for ngx-react-interop. Use whenever a feature is added or changed, or a scenario needs an example.
---

# Stories & docs

Every supported scenario has at least one **working MUI story** with its code shown.

## SSR fixtures

The `SSR/Server output` story shows real prerendered output of `projects/ssr-app` (`stories/ssr/fixtures/*.html`). After changing server rendering or `ssr-app` pages regenerate them with `UPDATE_SSR_FIXTURES=1 npm run test:ssr`.

## Story rules (see ADR 0005 for why)

- File: `projects/showcase/src/stories/<area>/<scenario>.stories.ts`. Title: `<Area>/<Scenario>`.
- Do **not** set `component` in meta. Import bridges via `moduleMetadata({ imports: [...] })` and render through an explicit template. Bind outputs to `onX` args (`(clicked)="onClicked($event)"`, args `onClicked: fn()`).
- Expose meaningful `args` and declare `argTypes` with a `control` for **every** arg: without `component` in meta, Storybook shows no control for args lacking `argTypes`.
- `play` must:
  1. assert the scenario works (`canvas`, `userEvent`, `expect` from `storybook/test`);
  2. if the story has args, call `await updateArgs(ctx, {...})` (`src/testing/update-args.ts`) and assert the MUI DOM updated **in place**. Keep the element reference from before and `expect(after).toBe(before)`.
- Show real code. Set `parameters.docs.source.code` from the real files (`?raw` imports of the bridge and usage), never pasted text.
- Register the scenario in `src/stories/scenarios.ts` (scenario → story ids and the public exports it demonstrates). The test-only story `src/stories/scenario-matrix.stories.ts` fails for scenarios without stories, stories outside the matrix, and public exports no scenario covers.
- Put example code in real files (`src/bridges/mui/*`, `src/examples/*`) so code panels can import it with `?raw`. Use `sourceCode({ 'file.ts': source, 'usage.html': template })` from `src/stories/source.ts`.
- MUI animates colors: wrap computed-style assertions in `waitFor`. A MUI component may change its root element when props change (e.g. `Chip` without `onDelete`); assert in-place updates only where React keeps the node.

## Localization

Showcase texts are English and Russian (ADR 0012): add every user-visible string of an example to both languages in `src/i18n/messages.ts` and use `t()` / `useT()`. Guides need an `<En>` and a `<Ru>` body.

## MDX guides

`src/stories/guides/*.mdx`. Explain the why, then the how. No Markdown tables: Storybook MDX has no GFM, they render as raw text (use lists). Embed stories with `<Canvas of={Stories.X} sourceState="shown" />`. Link API names to TSDoc.

## TSDoc

Every public export: summary, `@param`/`@returns`, an `@example`, and `@experimental` when it depends on an experimental Angular API.

## Check

```bash
npm run test:stories   # all stories + play in headless Chromium
npm run storybook      # manual pass: Controls change the component, code panel matches source
```
