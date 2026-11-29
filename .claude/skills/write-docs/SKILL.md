---
name: write-docs
description: Write ng-doc guides and demos (English and Russian), Storybook scenario stories and TSDoc for ngx-react-interop. Use whenever a feature is added or changed, or a scenario needs an example.
---

# Docs, demos & stories

Every supported scenario has two things: a **working MUI story** in Storybook (the internal test harness: `play`, args reactivity, scenario matrix) and an **ng-doc demo with a guide section in English and Russian** (the public documentation, ADR 0014).

## ng-doc pages and demos (`projects/docs`)

- A page is a folder `docs/<en|ru>/<category>/<name>/` with `ng-doc.page.ts` and `index.md`. The `en` and `ru` trees mirror each other (a test checks it). `index.md` starts with front matter `keyword: <Name>Page` (`<Name>RuPage` in `ru`; keywords are unique and must resolve, or the build fails).
- A demo is a small component in `docs/demos/<area>/<kebab-name>.ts` (`.ts` only, class `XDemo`) that reuses a showcase bridge or example through the `@showcase/*` alias. Register it in `demos: { XDemo }` of **both** pages and place it with `{{ NgDocActions.demo("XDemo") }}`. Never pass `expanded: true`: it opens the code tab and hides the preview. Use `{ isolated: true }` only when the demo needs its own root injector.
- Show real code: `// snippet-from-file="../../../../showcase/src/examples/x.ts" "x.ts"` at the top of the demo file. `?raw` imports use relative paths; never `document.baseURI` (server DOM), use `import.meta.env.BASE_URL`.
- Demos that own the URL (routers, route scopes) are an id in `src/app/embedded-demo.ts` of the showcase and `<demo-embedded-showcase demo="id" />` in the demo.
- A playground (`playgrounds: { Name: { target, template } }` + `{{ NgDocActions.playground("Name") }}`) derives controls from signal `input()`/`model()`; union-typed inputs get no select.
- Markdown tables work in ng-doc. Link API names with `*XPage` keywords or `` `*Symbol` ``.
- Register the scenario in `docs/scenario-pages.ts` (same names as `src/stories/scenarios.ts`; `docs-structure.spec.ts` compares them).
- Texts of examples go through `messages.ts` (`t()`/`useT()`); prose lives in `index.md` of each language.
- Check: `npm run docs` (dev, port 4300) for a manual pass, `npm run test:docs` (build, prerender and site tests).

## Internal scenario tests (Storybook)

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

Showcase texts are English and Russian (ADR 0012): add every user-visible string of an example to both languages in `src/i18n/messages.ts` and use `t()` / `useT()`. Guide pages need both an `en` and a `ru` version.

## TSDoc

Every public export: summary, `@param`/`@returns`, an `@example`, and `@experimental` when it depends on an experimental Angular API.

## Check

```bash
npm run test:stories   # all stories + play in headless Chromium
npm run test:docs      # docs site build, prerender and e2e
npm run docs           # manual pass of the guides and demos
```
