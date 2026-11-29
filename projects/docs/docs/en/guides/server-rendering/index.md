---
keyword: ServerRenderingPage
---

With `provideReactInteropServer()` the HTML that Angular SSR and prerendering produce contains the markup of your React components (an MUI button is a real `<button class="MuiButton-root">`), with root providers, `<react-scope>`s and the React context of parent components applied. Pages work without JavaScript and have content for search engines. Client-side rendering needs no change.

## Setup

Add the provider to the **server** config only. `@angular/platform-server` (an optional peer dependency) must be installed, as for any Angular SSR app.

```ts
// app.config.server.ts
import { mergeApplicationConfig, type ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideReactInteropServer } from 'ngx-react-interop/server';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes)), provideReactInteropServer()],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

`RenderMode.Server` and `RenderMode.Prerender` use the same code path. `provideReactInteropServer({ timeout })` bounds the time React may spend on the server (default 5000 ms, Suspense data included).

## How it works

1. During the Angular render every bridge marks its host with `ngSkipHydration` and queues a mount.
2. Before the document is serialized the library renders the same React tree as the browser with `prerender` (it waits for Suspense data) and moves each bridge's markup into its host. Angular content that a bridge projects as `children` is moved to its position.
3. In the browser Angular hydrates the page and clears the bridge hosts; React renders them again in the same task, so no frame shows an empty host. There is no React hydration: the React DOM is re-created.

A render error or a timeout never breaks the response: the problem is reported to `ErrorHandler` and the bridge keeps its Angular content.

## What the server sends

The page below is the real prerendered output of the SSR test app, shown without running any script.

{{ NgDocActions.demo("ServerOutputDemo", { expanded: true }) }}

## Prerendering

`RenderMode.Prerender` runs the same code at build time (`outputMode: 'static'`); use `getPrerenderParams` for routes with parameters. Add `provideClientHydration()` (with `withEventReplay()` / `withIncrementalHydration()` if you like) as usual.

## Limits

- Angular content inside a bridge is re-created on the client instead of hydrated, and `withEventReplay()` does not replay events inside bridges. Keep bridges as leaves of your layout and build the layout from Angular elements.
- Clicks on server-rendered React markup before the client starts are lost.
- Angular views created by React on the server (`reactSlot`, `AngularTemplate`, `AngularComponent`) use the state available synchronously. Resources started inside them are not awaited.
- `<title>` and `<meta>` rendered by React are ignored on the server; use Angular's `Title` and `Meta`.
- TanStack Router: `RouterProvider` without `router.load()` renders its pending state on the server. React Router data mode is not supported.

## Recipes

### MUI and Emotion

Create the Emotion cache **per application instance**. Emotion's default cache is shared by all requests, so only the first response would contain the component styles. A provider factory runs in the injection context of each request:

```ts
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { CSP_NONCE, inject } from '@angular/core';

provideReactInterop(
  withReactProviders(
    reactProvider(CacheProvider, () => ({
      value: createCache({ key: 'css', nonce: inject(CSP_NONCE, { optional: true }) ?? undefined }),
    })),
    reactProvider(CssBaseline),
  ),
);
```

The server moves the styles into `<head>`; on the client Emotion adopts them, so there is no flash of unstyled content.

### TanStack Query

Fetch on the server, store `dehydrate(queryClient)` in Angular's `TransferState`, and wrap the client tree in `HydrationBoundary`. This is an application recipe, not library API.

### Observables and resources

`useObservable` returns `initialValue` (or the synchronous value) on the server; asynchronous sources are not awaited. Use `resource()` / `httpResource()` with `useResource` for data the server should wait for.
