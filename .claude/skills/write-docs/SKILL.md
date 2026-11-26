---
name: write-docs
description: Write Storybook stories, MDX guides and TSDoc for ngx-react-interop. Use whenever a feature is added or changed, or a scenario needs an example.
---

# Stories & docs

Every supported scenario has at least one **working MUI story** with its code shown.

## Story rules (see ADR 0005 for why)

- File: `projects/showcase/src/stories/<area>/<scenario>.stories.ts`. Title: `<Area>/<Scenario>`.
- Do **not** set `component` in meta. Import bridges via `moduleMetadata({ imports: [...] })` and render through an explicit template. Bind outputs to `onX` args (`(clicked)="onClicked($event)"`, args `onClicked: fn()`).
- Expose meaningful `args` + `argTypes` (Controls) for every input the scenario can change.
- `play` must:
  1. assert the scenario works (`canvas`, `userEvent`, `expect` from `storybook/test`);
  2. if the story has args, call `await updateArgs(ctx, {...})` (`src/testing/update-args.ts`) and assert the MUI DOM updated **in place**. Keep the element reference from before and `expect(after).toBe(before)`.
- Show real code. Set `parameters.docs.source.code` from the real files (`?raw` imports of the bridge and usage), never pasted text.
- Register the scenario in `src/stories/scenarios.ts` (scenario → story id). A test fails for scenarios without stories. (The matrix and its test arrive with the first feature in Phase 1.)

## MDX guides

`src/stories/guides/*.mdx`. Explain the why, then the how. Embed stories with `<Canvas of={Stories.X} sourceState="shown" />`. Link API names to TSDoc.

## TSDoc

Every public export: summary, `@param`/`@returns`, an `@example`, and `@experimental` when it depends on an experimental Angular API.

## Check

```bash
npm run test:stories   # all stories + play in headless Chromium
npm run storybook      # manual pass: Controls change the component, code panel matches source
```
