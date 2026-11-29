---
keyword: ServerRenderingRuPage
---

С `provideReactInteropServer()` HTML, который выдают Angular SSR и prerender, содержит разметку ваших React-компонентов (кнопка MUI — настоящий `<button class="MuiButton-root">`) с корневыми провайдерами, `<react-scope>` и React-контекстом родительских компонентов. Страницы работают без JavaScript и содержат контент для поисковиков. Клиентский рендеринг менять не нужно.

## Подключение

Добавьте провайдер только в **серверный** конфиг. Должен быть установлен `@angular/platform-server` (необязательная peer-зависимость), как в любом приложении с Angular SSR.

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

`RenderMode.Server` и `RenderMode.Prerender` идут по одному и тому же коду. `provideReactInteropServer({ timeout })` ограничивает время работы React на сервере (по умолчанию 5000 мс, вместе с ожиданием Suspense-данных).

## Как это работает

1. Во время рендера Angular каждый мост помечает свой хост `ngSkipHydration` и ставит монтирование в очередь.
2. Перед сериализацией документа библиотека рендерит то же дерево React, что и браузер, через `prerender` (он ждёт Suspense-данные) и переносит разметку каждого моста в его хост. Angular-контент, который мост проецирует как `children`, переносится на своё место.
3. В браузере Angular гидрирует страницу и очищает хосты мостов; React рендерит их заново в той же задаче, поэтому ни один кадр не показывает пустой хост. Гидрации React нет: DOM React пересоздаётся.

Ошибка рендера или таймаут никогда не ломают ответ: проблема уходит в `ErrorHandler`, а мост остаётся с Angular-контентом.

## Что отправляет сервер

Страница ниже — настоящий prerender-вывод тестового SSR-приложения, показанный без запуска скриптов.

{{ NgDocActions.demo("ServerOutputDemo", { expanded: true }) }}

## Prerender

`RenderMode.Prerender` выполняет тот же код на этапе сборки (`outputMode: 'static'`); для маршрутов с параметрами используйте `getPrerenderParams`. `provideClientHydration()` (при желании с `withEventReplay()` / `withIncrementalHydration()`) добавляется как обычно.

## Ограничения

- Angular-контент внутри моста на клиенте создаётся заново, а не гидрируется, и `withEventReplay()` не повторяет события внутри мостов. Делайте мосты «листьями» раскладки, а раскладку собирайте из Angular-элементов.
- Клики по серверной React-разметке до запуска клиента теряются.
- Angular-view, которые React создаёт на сервере (`reactSlot`, `AngularTemplate`, `AngularComponent`), используют состояние, доступное синхронно. Ресурсы, запущенные внутри них, не дожидаются.
- `<title>` и `<meta>`, отрендеренные React, на сервере игнорируются; используйте `Title` и `Meta` из Angular.
- TanStack Router: `RouterProvider` без `router.load()` на сервере рендерит состояние ожидания. React Router в data mode не поддерживается.

## Рецепты

### MUI и Emotion

Создавайте кэш Emotion **на каждый экземпляр приложения**. Кэш Emotion по умолчанию общий для всех запросов, поэтому стили компонентов получил бы только первый ответ. Фабрика провайдера выполняется в injection context каждого запроса:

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

Сервер переносит стили в `<head>`, на клиенте Emotion их подхватывает, поэтому вспышки нестилизованного контента нет.

### TanStack Query

Загружайте данные на сервере, положите `dehydrate(queryClient)` в `TransferState` Angular и оберните клиентское дерево в `HydrationBoundary`. Это рецепт для приложения, а не API библиотеки.

### Observable и ресурсы

На сервере `useObservable` возвращает `initialValue` (или синхронное значение); асинхронные источники не ждутся. Для данных, которые сервер должен дождаться, используйте `resource()` / `httpResource()` с `useResource`.
