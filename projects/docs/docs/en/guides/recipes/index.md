---
keyword: RecipesPage
---

## Reactive MUI theme from a signal

Props factories run in an injection context and re-run when signals change:

```ts
reactProvider(ThemeProvider, () => ({ theme: inject(ThemeSettings).theme() }));
```

(See _Contexts / Root providers_.)

## Emotion cache with a CSP nonce

```ts
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

reactProvider(CacheProvider, () => ({
  value: createCache({ key: 'css', nonce: inject(CSP_NONCE, { optional: true }) ?? undefined }),
}));
```

Declare it before `ThemeProvider` so it is the outer provider.

## TanStack Query

```ts
provideReactInterop(
  withReactProviders(reactProvider(QueryClientProvider, { client: queryClient })),
);
```

Share the same `QueryClient` with Angular by providing it as a token and using `inject()` in the props factory.

## Lazy React components

Load a React component only when needed with `@defer`; a bridge component renders when it is created:

```html
@defer (on viewport) {
<mui-data-grid [rows]="rows()" />
} @placeholder {
<p>Loading…</p>
}
```

Put the heavy React import in the bridge's file, so it is only loaded with the deferred component.

## Internationalization

Provide the locale through a React provider that reads an Angular signal (`LocalizationProvider` `adapterLocale`, `ThemeProvider` locale) so a language switch updates every bridge without a remount.
