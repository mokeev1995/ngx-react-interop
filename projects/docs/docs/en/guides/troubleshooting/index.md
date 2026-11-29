---
keyword: TroubleshootingPage
---

**An Angular component in a `.tsx` file loses its inputs/outputs in Storybook.** The Analog compiler drops signal metadata in `.tsx`. Keep Angular components in `.ts` and use `createElement` for React in them.

**Inputs do not reach React / "must be a signal input".** Bridges map signal `input()`s and `model()`s only. Decorator `@Input()`s are not supported.

**Typing in a controlled field drops characters.** Writing to `model()`/`output()` from a React callback flushes Angular synchronously. If the value comes from a slow source (router state), keep the typed text in local state.

**A control state does not update in an `OnPush` view.** Expose it as a signal, e.g. `toSignal(control.events)`.

**Layout looks different.** Hosts are `display: contents`; style the React element, not the host.

**Effects run twice in development.** That is StrictMode (`withStrictMode()`); make effects symmetric. Tests use StrictMode too (`provideReactInteropTesting`).

**"not wrapped in act(...)" warnings in tests.** Use `provideReactInteropTesting()` and `await flushReact()`.

**Storybook shows a dependency optimization error (NG0203) after adding imports.** The Vite cache is stale; restart Storybook. `.storybook/main.ts` pre-bundles the packages found in imports.

**Does it work with SSR?** Yes: add `provideReactInteropServer()` to the server config; see the `*ServerRenderingPage` guide.

**Why is Angular content inside a bridge re-created in the browser?** Bridge hosts are marked `ngSkipHydration` on the server, so Angular does not hydrate them; React renders them again when the client starts. Keep bridges as leaves and build the layout from Angular elements.

**Why did my `<title>` or `<meta>` from React disappear?** React 19 hoists them to the document head, which the server render ignores. Use Angular's `Title` and `Meta`.

**The server responds slowly.** React waits for Suspense data on the server, up to `provideReactInteropServer({ timeout })` (5000 ms by default). Components still pending then render nothing and keep their Angular content; the timeout is reported to `ErrorHandler`.

**Can the React root be Shadow DOM?** No: Emotion styles live in `document.head`.
