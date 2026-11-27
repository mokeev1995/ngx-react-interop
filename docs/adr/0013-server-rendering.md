# 0013 — Server rendering and prerendering of bridges

**Status:** Proposed · 2026-11-27 · will supersede [0004](0004-ssr.md) when accepted

Implementation plan: [`docs/ssr-plan.md`](../ssr-plan.md). This record becomes _Accepted_ after the Phase S0 spikes; their results go into _Spike results_ below.

## Context

ADR 0004 kept the code SSR-safe but rendered nothing for bridges on the server: the host contains only its Angular content, and React appears after the client starts. Users want React markup (MUI in particular) in the HTML that Angular SSR and prerendering produce, for first paint, SEO and pages that work without JavaScript.

Facts that constrain the design:

1. `createPortal` throws in React's server renderer ("Portals are not currently supported by the server renderer"). The single-root design (ADR 0001) renders every bridge as a portal.
2. `hydrateRoot` does not hydrate portal content: React's `HostPortal` branch does not move the hydration cursor into the portal container. The shared root cannot be hydrated, and its DOM is spread over Angular hosts instead of one container.
3. `prerender` from `react-dom/static` exists in the Node, edge and browser builds of React 19. It waits for Suspense data, accepts an abort `signal` (pending boundaries render their fallback) and an `onError` callback, and resolves to a Web `ReadableStream`. `renderToString` does not wait for Suspense data.
4. `@angular/platform-server` renders in this order: `whenStable()` → hydration annotation (`ngh`) → `appendServerContextInfo` → `BEFORE_APP_SERIALIZED` callbacks → `renderToString()`. Callbacks may return promises, which are awaited (`Promise.allSettled`); errors go to the error handler and rendering continues. There is no public hook between stability and annotation.
5. Hydration annotation checks `ngSkipHydration` with `hostElement.hasAttribute(...)`, so an attribute set at runtime before stability counts.
6. `afterNextRender` does not run on the server; effects do.

## Decision

### Server

- A new secondary entry point `ngx-react-interop/server` exports `provideReactInteropServer(options?: { timeout?: number })`, used in `app.config.server.ts` only. Server-only dependencies (`react-dom/static`, `@angular/platform-server`, an optional peer) are imported there and nowhere else.
- The core depends on two small tokens, not on the server code (DIP):
  - `ɵREACT_SERVER_RENDERING`: a queue of mounts, provided only by `/server`;
  - `ɵREACT_ROOT_HOST`: the root portal host, which is `ReactRootRenderer` by default and is replaced by a server root.
- Every bridge, scope and slot mounts through one internal function, `afterHostRender()`. In the browser it calls `afterNextRender`. On the server with `/server` it queues the mount. On the server without `/server` it does nothing, so the ADR 0004 behaviour stays.
- With server rendering on, a bridge sets `ngSkipHydration` and `data-nri-ssr` on its host in its constructor, before stability, so Angular does not annotate the bridge subtree. Scope hosts are not marked: their Angular content hydrates as usual.
- In a `BEFORE_APP_SERIALIZED` callback the server:
  1. runs the queued mounts in creation order (the same code as in the browser, so registries and scopes are built identically);
  2. renders the same tree as the client root with `prerender`, inside a server render context;
  3. stitches the HTML into the document.
- In the server render context:
  - `ScopeOutlet` renders an entry that has a container as `<nri-ssr-portal data-nri-key>` instead of a portal, each inside `<Suspense fallback={null}>`;
  - `AngularNodes` marks the `children` position with `data-nri-content-id`.
- Stitching:
  1. puts parked Angular content (and the nodes of Angular views created during the render) into their positions;
  2. moves marker content into bridge hosts, deepest first;
  3. moves root-level `<style>`/`<link>` into `<head>` (deduplicated);
  4. drops other root-level output, including React `<title>`/`<meta>`.
- Writing to the server render context during render is the only side effect allowed in React render code. It exists only in the server branch.
- Failure never breaks the response. Render errors and the timeout (default 5000 ms) go to `ErrorHandler`. A bridge without server markup gets its parked Angular content back.
- Prerendering (`RenderMode.Prerender`, `outputMode: 'static'`) runs the same code path at build time.

### Client

- The server stores `ɵSERVER_RENDERED_KEY` in `TransferState`.
- While that key is set and the application has not become stable yet, `ReactMountScheduler` batches mounts into one microtask and commits them inside `flushSync`. It does the same for any host with `data-nri-ssr` (incremental hydration). Angular clears the skipped hosts and React fills them in the same task, so no frame shows an empty host.
- Otherwise mounting is unchanged.

### Rejected alternatives

- **A `hydrateRoot` per top-level bridge.** Root providers that hold state would be duplicated per island, which breaks ADR 0001. Left for later research (opt-in, separate ADR).
- **Hydrating the shared root.** Impossible (facts 1–2).
- **Stitching before annotation to keep Angular hydration inside bridges.** There is no public hook (fact 4). Delaying stability with `PendingTasks` cannot detect that Angular is otherwise idle.
- **Unstitching the DOM on the client before hydration.** Raw content would be visible until React mounts. Text nodes cannot be hidden without wrappers, and wrappers break hydration paths.

## Consequences

- SSR and prerendered pages contain the markup of bridged React components, with root, scope and parent-component React context applied. The browser needs no configuration, and client-side rendering is unchanged.
- The React DOM is re-created on the client; there is no React hydration. Angular content inside bridges is re-created instead of hydrated, and `withEventReplay` does not replay events inside bridges. The guide advises keeping bridges as leaves of the layout.
- Clicks on server-rendered React markup before the client starts are lost.
- Angular views rendered inside React on the server (slots, `AngularTemplate`, `AngularComponent`) use the state available synchronously. Resources they start are not awaited.
- The server rendering time includes Suspense data, bounded by `timeout`.
- The design depends on the platform-server order in fact 4 and on `ngSkipHydration` semantics. Integration tests in the CI version matrix guard both.

## Spike results

To be filled in during Phase S0 of the plan. Each spike gets the version it ran on, the outcome, and the fallback chosen if it failed:

- **S0-1** — Angular SSR packages and the render order. **Passed** (Angular 22.3.0): `@angular/platform-server` and `@angular/ssr` export `BEFORE_APP_SERIALIZED`, `renderApplication`, `provideServerRendering`, `withRoutes`, `RenderMode`, `ServerRoute`, `getPrerenderParams`. `renderInternal` runs `prepareForHydration` → `appendServerContextInfo` → `BEFORE_APP_SERIALIZED` callbacks (`Promise.allSettled`) → `renderToString`; `whenStable` is awaited before it.
- **S0-2** — `ngSkipHydration` set at runtime: is the host cleared on the client, and are there `NG05xx` errors? **Passed** (Angular 22.3.0, `provideClientHydration(withEventReplay())`): the attribute set in the constructor reaches the HTML (`ngskiphydration`), markup appended in `BEFORE_APP_SERIALIZED` is cleared on the client, projected content is re-created, signals keep updating, no console errors. **Finding:** Angular's server DOM (domino) has no `Element.append()`; stitching must use `appendChild`/`insertBefore`/`removeChild` only (checked `prepend`, `replaceWith`, `remove` before use).
- **S0-3** — the test runner: `prerender` and `renderApplication` in the unit-test builder. **Passed** for the first two checks: both run in the main `ng test` runner (jsdom) without polyfills or a separate runner. The client round-trip also passed: server HTML with `ngskiphydration` loaded into jsdom and bootstrapped with `provideClientHydration()` in the unit runner produces no `console.error` (use `destroyPlatform()` between the server and client bootstrap).
- **S0-4** — takeover happens before the first painted frame. **Passed**: `afterNextRender` → `queueMicrotask` → `flushSync` left no frame with an empty host in 10 reloads at 4× CPU throttling (Chromium, Playwright).
- **S0-5** — MUI and Emotion styles survive the takeover. **Passed with a requirement:** with a per-render Emotion cache (`CacheProvider` + `createCache({ key: 'css' })` created for each render) the no-JS page and the page after takeover are pixel-identical, and `style[data-emotion]` end up in `<head>`. **Finding:** with Emotion's default cache, which is shared across requests, only the first request gets the component styles inline; later requests are unstyled. The MUI recipe must create the cache per application instance (a root provider with a factory).
- **S0-6** — the browser bundle has no server code, and `ng serve` works with SSR. **Passed:** the SSR build of the spike app has no server-renderer code in `dist/ssr-app/browser` (checked with a library-free app; re-check once `/server` exists). `ng serve` with SSR works (`react-dom/static` loads in the dev server). **Note:** Angular 22 rejects unknown `Host` headers; `ssr-app` needs `security.allowedHosts: ["localhost"]`.

## Implementation notes

- **Takeover is flash-free in the real app** (Phase S4): over 10 loads at 4× CPU throttling no painted frame has an empty bridge host, for SSR and prerendered pages and for a bridge in `@defer (hydrate on interaction)`. Angular clears the host when it locates the DOM element (the `ngskiphydration` attribute is in the server HTML), before the bridge constructor runs, so the server markup cannot be kept by the client; the synchronous commit in `ReactMountScheduler` is what closes the gap. When measuring, check the host in a task _after_ the frame: Angular's own tick runs in an animation-frame callback, so a check inside an earlier callback reports false flashes.
- **Clicks on server markup are not replayed**, including the click that triggers incremental hydration of a `@defer` block; the next click reaches the live bridge.
- **Test runner:** the browser build of `react-dom/static` leaves the last `ServerRenderContext` value behind (`_currentValue`), and the library test target runs files in one context, so the library target uses `isolate: true`. Round-trip specs need one file each (Angular keeps hydration state in module globals).
