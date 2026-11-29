---
keyword: RecipesRuPage
---

## Реактивная тема MUI из сигнала

Фабрики props выполняются в injection context и перезапускаются при изменении сигналов:

```ts
reactProvider(ThemeProvider, () => ({ theme: inject(ThemeSettings).theme() }));
```

(См. _Contexts / Root providers_.)

## Кэш Emotion с CSP nonce

```ts
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

reactProvider(CacheProvider, () => ({
  value: createCache({ key: 'css', nonce: inject(CSP_NONCE, { optional: true }) ?? undefined }),
}));
```

Объявите его до `ThemeProvider`, чтобы он был внешним провайдером.

## TanStack Query

```ts
provideReactInterop(
  withReactProviders(reactProvider(QueryClientProvider, { client: queryClient })),
);
```

Чтобы использовать тот же `QueryClient` в Angular, предоставьте его как токен и вызывайте `inject()` в фабрике props.

## Ленивые React-компоненты

Загружайте React-компонент только когда он нужен, через `@defer`; мост-компонент рендерится при создании:

```html
@defer (on viewport) {
<mui-data-grid [rows]="rows()" />
} @placeholder {
<p>Загрузка…</p>
}
```

Тяжёлый импорт React держите в файле моста, чтобы он загружался только вместе с отложенным компонентом.

## Интернационализация

Передавайте локаль через React-провайдер, который читает сигнал Angular (`adapterLocale` у `LocalizationProvider`, локаль у `ThemeProvider`), чтобы смена языка обновляла все мосты без повторного монтирования.
