# План: перенос документации со Storybook на ng-doc

Статус: предложение (не начато). Исполнителю: выполнять фазы строго по порядку, в конце каждой фазы
прогонять её «Критерии приёмки». Ничего не коммитить и не пушить, пока об этом не попросят.

## 1. Цель и рамки

**Сейчас:** вся публичная документация — Storybook 10 (`projects/showcase`): 14 MDX-страниц (введение,
быстрый старт, 12 гайдов) с двуязычными телами `<En>/<Ru>`, 27 сторей-примеров (MUI), двуязычные
тексты примеров через `t()`/`useT()` и сигнал `locale`, перевод сайдбара в `manager.ts`, матрица
сценариев, деплой статического Storybook на GitHub Pages из `release.yml`, API-референс — TypeDoc
(`npm run docs:api`, никуда не деплоится).

**Станет:**

- Публичный сайт документации — **ng-doc 22** (новый проект `projects/docs`), деплоится на GitHub
  Pages вместо Storybook.
- **Storybook остаётся внутренним инструментом**: сторей и их `play`-тесты (`npm run test:stories`,
  включая прогон на каждом языке) — это тестовый харнесс сценариев, он не деплоится. MDX-гайды из
  Storybook удаляются (их содержимое переезжает в ng-doc), стори — остаются все.
- **API-референс** генерируется ng-doc из TSDoc; TypeDoc удаляется.
- **Двуязычность сохраняется**: en/ru.
- Примеры и мосты MUI **остаются на месте** (`projects/showcase/src/{bridges,examples,i18n}`), оба
  потребителя (Storybook и ng-doc) импортируют их оттуда.

**Вне рамок:** переписывание примеров, изменение публичного API библиотеки, новые сценарии,
изменение `projects/ssr-app`.

## 2. Принятые решения

| №   | Решение                                                                                                                            | Почему                                                                                                                                                                                                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Р1  | Отдельный проект `projects/docs` (Angular-приложение на билдерах ng-doc), `projects/showcase` не трогаем                           | `ng add @ng-doc/add` заменяет `build`/`serve` целевого проекта на свои Vite-билдеры; в showcase это сломало бы Storybook (`browserTarget: showcase:build`)                                                                       |
| Р2  | Один билд, два зеркальных дерева страниц: `/en/...` и `/ru/...`                                                                    | ng-doc фиксирует UI-тексты на инжекторе (переключение «на лету» не поддерживается), но `provideNgDocTexts` работает в `providers` категории → русская ветка получает `NG_DOC_TEXTS_RU`. Один билд, один деплой, один URL-простор |
| Р3  | API-референс — `ng-doc.api.ts` из TSDoc; TypeDoc и `docs:api` удалить                                                              | Один движок, страницы API линкуются из гайдов по ключевым словам, API попадает в поиск                                                                                                                                           |
| Р4  | Примеры/мосты остаются в `projects/showcase/src`, `projects/docs` импортирует их через алиас `@showcase/*`                         | Нулевой риск для Storybook, никакого массового переезда файлов, DRY сохраняется                                                                                                                                                  |
| Р5  | Демки ng-doc — отдельные тонкие компоненты-обёртки в `projects/docs/docs/demos/**`, они переиспользуют мосты/примеры showcase      | Стори Storybook — это `template` + `args`, а ng-doc демка — это компонент. Обёртка — единственный новый код                                                                                                                      |
| Р6  | Код в документации берётся из реальных файлов: блоки с `file="…"` и `snippet-from-file`, никакого копипаста                        | Правило DRY проекта (раньше это обеспечивал `?raw` + `sourceCode()`)                                                                                                                                                             |
| Р7  | Живые демки встроены в страницы гайдов; каталог сценариев — одна страница «Examples/Примеры» на язык, построенная из общей таблицы | Иначе пришлось бы дублировать 24 страницы-примера × 2 языка; сценарии при этом остаются перечислимыми и проверяемыми тестом                                                                                                      |
| Р8  | Весь сайт документации работает с `withStrictMode()`                                                                               | `REACT_STRICT_MODE` читает корневой сервис (`ReactRootRenderer` — `providedIn: 'root'`), на уровне маршрута его не переопределить. Побочный плюс: все демки проверяются в StrictMode                                             |
| Р9  | Сайт пререндерится (`@ng-doc/builder:vite-application` + `provideReactInteropServer()`)                                            | GitHub Pages — статика без фолбэка, а SSR мостов у нас поддержан (ADR 0013); пререндер заодно проверяет серверный рендеринг библиотеки на ~40 страницах                                                                          |
| Р10 | Интерактивность вместо Storybook Controls — `playgrounds` ng-doc (4 штуки на ключевых страницах)                                   | Playground сам строит контролы из сигнальных `input()` моста                                                                                                                                                                     |

## 3. Факты об окружении (проверено 2026-11-29, перепроверять не нужно)

| Что                             | Требование ng-doc 22.2.1             | В репозитории                                                                       |
| ------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| ng-doc                          | `22.2.1` (latest), опубликован 18.11 | —                                                                                   |
| Angular                         | `>=22.0.0 <23.0.0`                   | 22.3.0 ✅                                                                           |
| Node                            | `>=24.15.0 <25` или `>=26.0.0 <27`   | локально 24.18, CI `node 24` ✅                                                     |
| Vite (Vite-движок)              | `^8.3.0`                             | 8.4.0 ✅ (в `package.json` — `"latest"`, зафиксировать)                             |
| `@analogjs/vite-plugin-angular` | `^2.8.0`                             | установлен 2.9.8, диапазон в `package.json` — `^2.7.3` (поднять) ✅                 |
| TypeScript                      | ng-doc тянет `typescript@6.0.3`      | `~6.0.2` → 6.0.3 ✅                                                                 |
| GitHub Pages URL                | —                                    | `https://mokeev1995.github.io/ngx-react-interop/` → base href `/ngx-react-interop/` |

Пакеты для установки (все — в `devDependencies` корневого `package.json`):

```bash
npm i -D @ng-doc/app@22.2.1 @ng-doc/builder@22.2.1 @ng-doc/core@22.2.1 @ng-doc/ui-kit@22.2.1 \
  @angular/cdk@^22.3.0 di-controls@2.1.0 @ng-web-apis/common@^4.0.0 @taiga-ui/polymorpheus@^5.0.0
npm i -D vite@^8.3.0 @analogjs/vite-plugin-angular@^2.8.0
npm uninstall typedoc
```

`@angular/cdk`, `di-controls`, `@ng-web-apis/common`, `@taiga-ui/polymorpheus` — peer-зависимости
`@ng-doc/app`/`@ng-doc/ui-kit`; ставим явно, чтобы lock-файл был детерминированным. `@ng-doc/add`
**не ставим**: настраиваем проект руками (схематик переписал бы цели showcase).

## 4. Целевая структура

```
projects/docs/
  vite.config.mjs                  # Vite-хост ng-doc (генератор + сборка приложения)
  ng-doc.config.ts                 # конфигурация ng-doc
  tsconfig.app.json
  vitest.docs.config.mts           # структурные + e2e тесты сайта
  public/favicon.ico
  src/
    index.html
    main.ts
    main.server.ts
    styles.scss
    typings.d.ts                   # declare module '*?raw'
    app/
      app.ts                       # ng-doc layout + переключатель языка
      app.config.ts
      app.config.server.ts
      app.routes.ts                # '' → лендинг выбора языка
      landing/landing.ts
      language-switcher.ts
      locale-from-url.ts           # синхронизация сигнала locale showcase с URL
  docs/                            # docsPath
    demo.providers.ts              # провайдеры страниц изолированных демок
    scenario-pages.ts              # сценарий → страницы (источник для «Примеров» и теста)
    demos/                         # компоненты-демки (общие для обоих языков)
      bridges/…  content/…  angular-data/…  contexts/…  forms/…  routing/…  core/…  ssr/…
    api/ng-doc.api.ts              # API-референс (один, вне языковых категорий)
    en/
      ng-doc.category.ts           # title 'English', route 'en'
      introduction/{ng-doc.page.ts,index.md}
      getting-started/{…}
      examples/{…}                 # каталог сценариев
      guides/
        ng-doc.category.ts
        core-concepts/{…}  bridging-components/{…}  … (12 гайдов)
    ru/                            # полное зеркало en, тексты по-русски
  test/docs-structure.spec.ts      # зеркальность деревьев, покрытие сценариев
  e2e/{server.ts,prerender.e2e.ts,site.e2e.ts}
ng-doc/                            # генерируется, в .gitignore
.cache/ng-doc/                     # генерируется, в .gitignore
```

Удаляется в конце миграции: `projects/showcase/src/stories/*.mdx`,
`projects/showcase/src/stories/guides/`, `projects/showcase/src/i18n/docs.tsx`, `typedoc.json`.

### Карта сайдбара

```
(корень)
├── English            (категория, route 'en', order 1, expanded: true)
│   ├── Introduction               order 1
│   ├── Getting started            order 2
│   ├── Guides                     (категория, order 3)
│   │   ├── Core concepts … Troubleshooting and FAQ  (12 страниц, порядок как в preview.ts)
│   └── Examples                   order 4
├── Русский            (категория, route 'ru', order 2)
│   └── … полное зеркало, заголовки по-русски
└── API Reference      (ng-doc.api.ts, order 3)
```

Порядок гайдов (из `projects/showcase/.storybook/preview.ts`, `storySort.order`): Core concepts,
Bridging components, Content and Angular in React, Angular data in React, React contexts, Forms,
Routing, Server rendering, Compatibility and SSR, Testing your bridges, Recipes,
Troubleshooting and FAQ. Задавать через `order: 1…12` у страниц.

### Соглашение о ключевых словах (keywords)

- английская страница: `<Name>Page` (например `CoreConceptsPage`, `BridgingComponentsPage`);
- русская страница: `<Name>RuPage` (`CoreConceptsRuPage`);
- API-референс: `ApiReference`.

Ссылки внутри страницы ведут **на свой язык**. Неизвестное ключевое слово ломает сборку — это и есть
проверка ссылок, отдельный линк-чекер не нужен.

## 5. Фаза 0. Спайк (де-риск, обязательно первым)

Цель — за один проход убедиться, что четыре нетривиальные вещи работают, и только потом делать
массовый перенос. Работать в ветке, не коммитить.

1. Установить пакеты (раздел 3), создать каркас `projects/docs` (все файлы из фазы 1).
2. Сделать **одну** страницу `docs/en/spike/` с:
   - демкой моста MUI (`MuiButton` из `@showcase/bridges/mui/button`);
   - демкой с React-примером из `.tsx` (`@showcase/examples/counter-card.tsx` через `CounterCard`
     или `examples/counter.ts`) — проверяем, что Analog в хосте ng-doc компилирует `.tsx`;
   - блоком кода с `file="../../../../showcase/src/bridges/mui/button.ts"` (проверяем относительные
     пути вне `docsPath`);
   - `playgrounds: { ButtonPlayground: { target: MuiButton, template: '<ng-doc-selector label="Save" />' } }`.
3. Запустить `npm run docs` (dev-сервер) → страница открывается, кнопка MUI отрисована, playground
   меняет label.
4. Запустить `npm run docs:build` → сборка проходит, в `dist/docs/browser/en/spike/index.html` есть
   разметка MUI (`MuiButton-root`) → пререндер мостов работает.
5. Проверить две «опасные» схемы (по одному маршруту каждая):
   - **изолированная демка**: `{{ NgDocActions.demo("…", { isolated: true }) }}` + `demo.providers.ts`
     с `{ provide: ErrorHandler, useExisting: ErrorLog }` → страница демки открывается в iframe,
     ошибка React попадает в лог;
   - **дочерние маршруты страницы**: `route: { path: 'routing-spike', children: [ { path: 'demo/**', component: … } ] }`
     - `disableFullscreenRoutes: true` и `<router-outlet>` внутри демки → навигация внутри демки
       работает и остаётся внутри страницы.

**Критерии приёмки фазы 0:** пункты 3–5 выполнены. Если п.5 (дочерние маршруты) не работает —
зафиксировать это в плане и использовать «План Б» из раздела 13 для 4 роутинговых демок; остальные
фазы это не блокирует. Если не компилируется `.tsx` (п.2) — остановиться и сообщить: без этого
3 примера (`counter-card.tsx`, `catalog-app.tsx`, `tanstack-app.tsx`, `unstable-card.tsx`,
`user-list.tsx`, `product-card.tsx`, `router-nav.tsx`, `notification-snackbar.tsx`,
`upload-progress.tsx`) не отрисуются, нужен другой подход (пререндер этих демок в `showcase`).

После спайка страницу `docs/en/spike/` удалить.

## 5a. Результаты фазы 0 (выполнена 2026-11-29)

Спайк выполнен на ветке `spike/ng-doc` (не закоммичен). Каркас `projects/docs` работает; ниже — что
подтвердилось и что **отличается от плана выше** (эти правки обязательны, они уже применены в
каркасе и должны быть учтены в фазе 1).

| Проверка                                                                           | Итог                       |
| ---------------------------------------------------------------------------------- | -------------------------- |
| Мост MUI + `.tsx`-пример (`Counter` → `CounterCard`) в демке, dev-сервер           | ✅ после правок 1–2        |
| Код из файла вне `docsPath` (`snippet-from-file`, `file=`)                         | ✅                         |
| Playground из сигнальных `input()` моста                                           | ✅                         |
| `ng build docs`: пререндер, разметка MUI в HTML (`MuiButton-root`), 5 маршрутов    | ✅                         |
| Изолированная демка (iframe) + `ErrorHandler → ErrorLog` через `demo.providers.ts` | ✅                         |
| Роутинговые демки как дочерние маршруты страницы / со своим Router                 | ❌ нужен план Б (правка 5) |

Правки к плану:

1. **`.tsx` в dev-сервере:** Analog выключает штатную трансформацию Vite, JSX падал
   (`Failed to parse source … invalid JS syntax`). В `vite.config.mjs` добавлено
   `oxc: { include: /\.[jt]sx$/, jsx: { runtime: 'automatic' } }`. Продакшен-сборка работала и без
   этого. Оставлено в шаблоне раздела 6.2.
2. **tsconfig docs должен включать `.tsx` и исходники библиотеки:** `include` дополнен
   `../showcase/src/**/*.ts(x)` и `../ngx-react-interop/**/*.ts(x)`; `exclude` — пути **относительно
   самого tsconfig**, поэтому `**/*.spec.ts` не покрывает чужие папки: добавлены
   `../showcase/**/*.spec.ts(x)`, `../showcase/src/{stories,testing}/**`, `../showcase/.storybook/**`,
   `../ngx-react-interop/**/*.spec.ts(x)`, `../ngx-react-interop/test/**`. Иначе dev-сервер отдаёт
   500 (`Cannot find name 'describe'`).
3. **`strictTemplates: false`** в `angularCompilerOptions` docs: пример `mail-tabs.ts`
   (`t('mailTabs.' + id)`) не проходит строгую проверку шаблонов (Storybook её не выполняет). Примеры
   не менялись.
4. **Кастомные иконки:** `icon="angular"` в сниппетах/блоках требует SVG в `assets/icons` — иначе
   пререндер логирует 404 на странице. Иконки не использовать (или добавить файлы в `public/assets/icons`).
5. **Роутинговые демки (№21, 26–28) — вариант из 9.3 не работает.** Причины, проверено:
   - примеры используют корневые абсолютные ссылки (`/`, `/product/42`, `/editor`, `/catalog`), поэтому
     как дочерние маршруты страницы документации они уводят со страницы (клик по «Home» сменил
     реальный URL на `/`);
   - отдельный Router в `createEnvironmentInjector` внутри демки не виден React-части: хуки
     (`useInject(Router)`, `AngularLocationSource`) берут инжектор из общего React-дерева (корневой
     или scope), а не из инжектора демки.
     **План Б для этих 4 демок (принят):** публиковать их как отдельное приложение `projects/showcase`
     (в нём уже есть реальный URL-плейграунд для роутинга) по подпути `/showcase/` рядом с
     документацией и вставлять в страницу iframe с демкой; в самом показе кода использовать
     `file=`/`snippet-from-file` как обычно. Это добавляет в фазу 1 шаг «showcase: маршруты для 4
     примеров + язык из URL» и в фазу 8 — сборку `ng build showcase` в `dist/docs/browser/showcase`.
     Детали согласовать до начала фазы 4.
6. **Мелочь:** после смены `tsconfig` dev-сервер ng-doc держит старую TS-программу — перезапускать
   его (`preview_stop`/`preview_start`), иначе ошибки «залипают».

## 5b. Результаты фазы 1 (выполнена 2026-11-29)

Каркас `projects/docs` готов: `npm run docs:generate`, `typecheck`, `lint`, `format:check` зелёные,
dev-сервер `npm run docs` (порт 4300) показывает пустой сайт (навбар, поиск, тема, GitHub), Storybook
собирается и `npm run test:stories -- --project storybook-ru` проходит (33 теста). Отличия от текста
раздела 6:

1. `docs:generate` в `package.json` — с полным набором флагов (`--workspace . --config … --docs-root …
--tsconfig … --output-root ng-doc/docs --cache-root .cache/ng-doc/docs`): без них CLI берёт свои
   пути (`.ng-doc/…`).
2. `strictTemplates` в docs **остался включённым**: вместо ослабления (5а, п.3) поправлен пример
   `mail-tabs.ts` (метод `label(id)` с `as MessageKey`) — это ещё и чинит `ng build showcase`,
   который падал на этом же месте.
3. **Plan Б сделан в showcase** (`src/app/embedded-demo.ts`, `src/main.ts`): `/?demo=<id>&lang=<en|ru>`,
   `<id>` — `angular-router`, `react-router`, `tanstack-router`, `route-scope`; приложение со своим
   `provideRouter(…, withHashLocation())`, MUI-провайдерами и StrictMode; без параметра работает прежний
   `App`. Проверено: `/?demo=react-router&lang=ru` показывает русский интерфейс, навигация внутри
   iframe идёт по `#/catalog`. iframe в документации должен иметь `src` с параметрами (после
   перезагрузки самого iframe параметры теряются — это нормально).
4. Не сделано в фазе 1 (по плану это фазы 2, 3 и далее): переключатель языка, `locale-from-url`,
   лендинг, категории `en`/`ru`, `ng-doc.api.ts`. `typedoc` и `docs:api` пока на месте (убираются
   в фазе 3).
5. `engines.node` корня поднят до `>=24.15.0`; `vite` зафиксирован как `^8.4.0`.

## 5c. Результаты фазы 2 (выполнена 2026-11-29)

- Сделано по разделу 7 без отклонений: `locale-from-url.ts`, категории `docs/en` и `docs/ru`, `language-switcher.ts`, лендинг `/` с редиректом по `navigator.language`.
- Проверено: `provideNgDocTexts(NG_DOC_TEXTS_RU)` в `providers` категории **работает** — на `/ru/...` оглавление называется «На этой странице» (риск 4 снят, запасной вариант с двумя билдами не нужен).
- Добавлено: `expanded: true` у русской категории (иначе активная ветка сворачивалась).
- Временные страницы `docs/en/introduction` и `docs/ru/introduction` (заглушки) заменит фаза 5.
- Пререндер: 5 маршрутов (`/`, `/en/introduction`, `/ru/introduction`, …); `typecheck`, `eslint`, `prettier` зелёные.

## 5d. Результаты фазы 3 (выполнена 2026-11-29)

- `docs/api/ng-doc.api.ts` с 8 областями (по `public-api.ts` каждой точки входа). Пререндер: 64 маршрута.
- URL страниц: `/api/<вид>/<область>/<имя>`, например `/api/functions/core/provideReactInterop` (не `/api/core/...`).
- Страница `provideReactInterop` показывает описание, сигнатуру, параметры и `@example`; инлайн-код `` `provideReactInterop` `` в гайде стал ссылкой на неё.
- Удалены `typedoc.json`, скрипт `docs:api`, зависимость `typedoc`; в `verify` шаг `docs:api` заменён на `docs:build`. Ссылки в README и CONTRIBUTING поправлены коротко; полная переработка текстов — фаза 10.

## 5e. Результаты фазы 4 (выполнена 2026-11-29)

- 29 демок в `projects/docs/docs/demos/<area>/<kebab-name>.ts` (areas: `bridges`, `content`, `angular-data`, `contexts`, `core`, `forms`, `routing`, `ssr`) + `demos/routing/embedded-showcase.ts`. Проверено на временной странице со всеми демками (`dev` и пререндер, 94 маршрута, страница потом удалена): все 29 рендерятся, вкладки исходников показывают реальные файлы, `ReactiveFormsDemo` выдаёт известное предупреждение Angular про `disabled` (оно же есть в Storybook).
- Демки 21 и 26–28 — **iframe на showcase** (план Б), компонент `EmbeddedShowcase`: `src = <BASE_URL>showcase/?demo=<id>&lang=<язык>`. Раздел 9.3 с дочерними маршрутами **не используется**. В dev-сервере docs (`npm run docs`) showcase не раздаётся, там iframe показывает сам сайт; нормально работает после деплоя (фаза 8: сборка showcase в `showcase/`).
- `ErrorHandlingDemo` (№23) **обязательно регистрировать с `{ isolated: true }`**: `ErrorLog` подменяет `ErrorHandler` только в `demo.providers.ts`; на обычной странице журнал остаётся пустым.
- Подводные камни: (а) `?raw` в docs резолвится относительно файла, алиасы (`@showcase/...?raw`) не работают, нужен относительный путь; (б) `demos: { ...ns }` не поддерживается, нужен литеральный объект с идентификаторами; (в) `document.baseURI` не реализован в серверном DOM (NotYetImplemented) → использовать `import.meta.env.BASE_URL`.
- Демки регистрируются на страницах гайдов в фазе 5 (сейчас ни на одной странице не подключены).

## 5f. Результаты фазы 5 (выполнена 2026-11-29)

- 14 гайдов × 2 языка + «Examples»/«Примеры» (`scenario-pages.ts`, 27 сценариев, а не 24 как в плане) сконвертированы скриптом из MDX; `docs:build` проходит, пререндер 104 маршрута, на страницах нет остатков MDX. Демки зарегистрированы на страницах по таблице 9.2; `ErrorHandlingDemo` с `{ isolated: true }`.
- Заголовок страницы берётся из первого `# ` тела (ru-заголовки — из русских тел, например «Основные идеи»); у `compatibility` второй `# SSR` понижен до `##`.
- Перекрёстные ссылки `_Guides / X_` → `` `*XPage` `` / `` `*XRuPage` ``; в `index.md` Examples имена выводятся через `| escape` (иначе `<react-component>` пропадает как HTML-тег).
- `{{...}}` в тексте (`inputs={{...}}`) пришлось обернуть в `{% raw %}`.
- Переписаны упоминания Storybook во вводной и в разделе про роутинг; пункты troubleshooting про Storybook оставлены (они для пользователей библиотеки со своим Storybook).
- Не сделано (по плану позже): `file=` вместо вставленного кода в блоках; таблицы вместо списков (правило write-docs ещё действует до фазы 10).

## 5g. Результат фазы 6 (playgrounds)

- Страницы `bridging-components` (en/ru): 4 playground-а (`ButtonPlayground`, `ChipPlayground`, `SliderPlayground`, `TextFieldPlayground`) на мостах `MuiButton/MuiChip/MuiSlider/MuiTextField` из `@showcase`, секция «Playground» перед «Notes/Заметки».
- Проверено в dev: контролы выводятся из сигнальных `input()`/`model()`; смена `disabled` обновляет MUI на месте (тот же DOM-узел). `docs:build` — 104 маршрута.
- Ограничение: для типов `ButtonProps['variant']` ng-doc не строит select (контрол «Choose the value» без вариантов, тип `undefined`). Не критично; при необходимости задать `properties`/`data` явно.

## 5h. Результат фазы 7 (тесты и гейты)

- `projects/docs/vitest.docs.config.mts`, `test/docs-structure.spec.ts` (7 проверок: зеркальность en/ru, ключевые слова, 27 сценариев, регистрация демок, нет MDX-остатков), `e2e/server.ts` (статический сервер на `node:http`, порт 4401, фолбэк `index.csr.html`; `express` не нужен), `e2e/prerender.e2e.ts` (5), `e2e/site.e2e.ts` (4: демки и playground, переключатель языка и TOC, изолированная демка, поиск).
- Скрипт `test:docs` (`docs:build` + vitest), `verify` = прежний набор, где `docs:build` заменён на `test:docs` в конце. `docs:generate` в verify не нужен: его выполняет `ng build docs`.
- Исправлена ошибка фазы 4–5: `expanded: true` в `NgDocActions.demo` открывает вкладку с кодом, а превью прячет. Опция удалена из всех страниц, теперь по умолчанию открыто превью, код во вкладках.
- Отличия от плана: нет проверки `prerendered-routes.json` (файла нет), вместо неё проверяется файл `api/functions/core/provideReactInterop/index.html`. Путь изолированной демки: `/demo-preview/<lang>/guides/<page>/<Demo>`.

### 5i. Результат фазы 8 (деплой)

- `scripts/build-docs-site.mjs` (`npm run docs:build`): `ng build docs` (пререндер) → `ng build showcase --base-href=<base>showcase/` → копия в `dist/docs/browser/showcase/` → `404.html` ← `index.csr.html`, `.nojekyll`. `DOCS_BASE_HREF` задаёт подпуть (по умолчанию `/`). Прежний `ng build docs` — `npm run docs:build:app`.
- `release.yml`: job `storybook` заменён на `docs` (`DOCS_BASE_HREF=/ngx-react-interop/`, `npm run docs:build`, upload-pages-artifact из `dist/docs/browser`). `ci.yml` не менялся: `verify` включает `test:docs`, которая вызывает `docs:build`.
- Проверено при `DOCS_BASE_HREF=/ngx-react-interop/` на статике с подпутём: `<base href>` во всех страницах (`showcase/` — `/ngx-react-interop/showcase/`), страницы, iframe-демки (`showcase/?demo=…`), `demo-preview` отдаются, ошибок консоли нет.

### 5j. Результат фазы 9 (чистка Storybook)

- Удалены `Introduction.mdx`, `getting-started.mdx`, `stories/guides/` (12 MDX) и `src/i18n/docs.tsx`; из `.storybook/main.ts` убран glob `*.mdx`, из `storySort` — `Introduction`/`Getting started`/`Guides`, из `sidebar.ts` — группа и секция гайдов. `addon-docs` и `storybook-i18n` оставлены.
- `build-storybook` и `test:stories` (все языки: 56 файлов, 66 тестов) зелёные; матрица сценариев не потребовала новых переводов.
- Ссылки на MDX в `CLAUDE.md`, skill `write-docs`, ADR 0005/0012, `docs/plan.md` и `ssr-plan.md` обновляются в фазе 10.

### 5k. Результат фазы 10 (документация решений)

- Новый ADR 0014; обновлены ADR 0005 (раздел «Update»), 0012 (часть про MDX помечена заменённой), `docs/adr/README.md`, `docs/plan.md` (ссылка), `CLAUDE.md` (layout, команды, Definition of done, раздел ng-doc), skills `write-docs` (переписан), `verify`, `create-bridge`, `release`, `README.md`, `CHANGELOG.md`.
- В репозитории нет упоминаний `typedoc` и `docs:api`, кроме исторических (`CHANGELOG`, `ssr-plan.md`, этот план) и ADR 0014.

## 6. Фаза 1. Каркас проекта `projects/docs`

Все файлы — ровно такого содержания (пути указаны от корня репозитория).

### 6.1 `angular.json` — новый проект

Добавить в `projects` (после `showcase`):

```json
"docs": {
  "projectType": "application",
  "root": "projects/docs",
  "sourceRoot": "projects/docs/src",
  "prefix": "docs",
  "architect": {
    "build": {
      "builder": "@ng-doc/builder:vite-application",
      "options": {
        "configFile": "projects/docs/vite.config.mjs",
        "outputPath": "dist/docs"
      },
      "configurations": {
        "production": { "mode": "production" },
        "development": { "mode": "development" }
      },
      "defaultConfiguration": "production"
    },
    "serve": {
      "builder": "@ng-doc/builder:vite-dev-server",
      "options": {
        "configFile": "projects/docs/vite.config.mjs",
        "port": 4300
      }
    }
  }
}
```

`configFile`/`outputPath` — относительно корня workspace. Другие опции (`budgets`, `outputHashing`)
Vite-билдеры не читают, не добавлять.

### 6.2 `projects/docs/vite.config.mjs`

```js
import path from 'node:path';

import { createNgDocAngularPlugins } from '@ng-doc/builder/generator/vite/angular/index.js';
import {
  createNgDocApplicationPlugin,
  createNgDocVitePlugin,
} from '@ng-doc/builder/generator/vite/index.js';

const workspaceRoot = path.resolve(import.meta.dirname, '../..');
const project = path.join(workspaceRoot, 'projects/docs');
const tsconfig = path.join(project, 'tsconfig.app.json');

export default {
  root: path.join(project, 'src'),
  publicDir: false,
  // GitHub Pages обслуживает сайт из подпути; в разработке и тестах — корень.
  base: process.env.DOCS_BASE_HREF ?? '/',
  plugins: [
    createNgDocApplicationPlugin({
      workspaceRoot,
      sourceRoot: 'projects/docs/src',
      browser: 'projects/docs/src/main.ts',
      server: 'projects/docs/src/main.server.ts',
      polyfills: [],
      styles: [
        'node_modules/@ng-doc/app/styles/global.css',
        'node_modules/@ng-doc/app/styles/themes/dark.css',
        'projects/showcase/src/styles.scss',
        'projects/docs/src/styles.scss',
      ],
      assets: [
        { glob: '**/*', input: 'projects/docs/public' },
        { glob: '**/*', input: 'node_modules/@ng-doc/app/assets', output: 'assets/ng-doc/app' },
        {
          glob: '**/*',
          input: 'node_modules/@ng-doc/ui-kit/assets',
          output: 'assets/ng-doc/ui-kit',
        },
      ],
    }),
    createNgDocVitePlugin({
      analogLiveReload: true,
      angularPlugins: createNgDocAngularPlugins({ tsconfig, workspaceRoot, liveReload: true }),
      angularComponentProbe: path.join(project, 'src/app/app.ts'),
      generator: {
        projectId: 'docs',
        workspaceRoot,
        configFile: path.join(project, 'ng-doc.config.ts'),
        defaults: {
          docsRoot: path.join(project, 'docs'),
          tsConfig: tsconfig,
          outputRoot: path.join(workspaceRoot, 'ng-doc/docs'),
          cacheRoot: path.join(workspaceRoot, '.cache/ng-doc/docs'),
        },
      },
    }),
  ],
};
```

Важно: `polyfills: []` — проект zoneless, `zone.js` не подключать.

### 6.3 `projects/docs/ng-doc.config.ts`

```ts
import type { NgDocConfiguration } from '@ng-doc/builder';

const config: NgDocConfiguration = {
  docsPath: 'projects/docs/docs',
  tsConfig: 'projects/docs/tsconfig.app.json',
  guide: { anchorHeadings: ['h1', 'h2', 'h3', 'h4'] },
  // Компоненты Angular делают члены protected для шаблона: в API их не показываем.
  api: { protectedMembers: false },
  // Страницы демок получают провайдеры из этого модуля (нужны изолированным демкам).
  demoProviders: () => import('./docs/demo.providers'),
  repoConfig: {
    url: 'https://github.com/mokeev1995/ngx-react-interop',
    mainBranch: 'main',
    releaseBranch: 'main',
    platform: 'github',
  },
};

export default config;
```

`demoApplication` не задаём: тогда страницы демок появляются только у страниц с изолированной
демкой — меньше пререндеренных маршрутов.

### 6.4 `projects/docs/tsconfig.app.json`

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "types": ["node", "vite/client"],
    "allowSyntheticDefaultImports": true,
    "resolveJsonModule": true,
    "moduleResolution": "bundler"
  },
  "include": ["src/**/*.ts", "docs/**/*.ts", "../../ng-doc/docs/**/*.ts"],
  "exclude": ["src/**/*.spec.ts", "test/**", "e2e/**"],
  "files": ["src/typings.d.ts"]
}
```

### 6.5 Корневой `tsconfig.json`

В `compilerOptions.paths` добавить (к существующим `ngx-react-interop*`):

```json
"@ng-doc/generated": ["./ng-doc/docs/index.ts"],
"@ng-doc/generated/*": ["./ng-doc/docs/*"],
"@showcase/*": ["./projects/showcase/src/*"]
```

В `references` добавить `{ "path": "./projects/docs/tsconfig.app.json" }`.

> `@ng-doc/generated` существует только после генерации, поэтому `npm run typecheck` в `verify`
> запускается **после** `npm run docs:generate` (см. фазу 8).

### 6.6 Файлы приложения

`projects/docs/src/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>ngx-react-interop</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="favicon.ico" />
  </head>
  <body>
    <docs-root></docs-root>
  </body>
</html>
```

`<base href>` и подключение стилей/скриптов добавляет плагин ng-doc — руками не писать.

`projects/docs/src/main.ts`:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig).catch((error) => console.error(error));
```

`projects/docs/src/main.server.ts`:

```ts
import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { withNgDocContentReady } from '@ng-doc/app';
import { App } from './app/app';
import { config } from './app/app.config.server';

const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, config, context);

/** ng-doc грузит контент страниц асинхронно: без обёртки пререндер может отдать пустую страницу. */
export default withNgDocContentReady(bootstrap);
```

`projects/docs/src/typings.d.ts`:

```ts
/** Vite raw-импорты: SSR-фикстуры и исходники, которые показывают демки. */
declare module '*?raw' {
  const content: string;
  export default content;
}
```

`projects/docs/src/styles.scss`:

```scss
:root {
  --ng-doc-app-max-width: 1600px;
}
```

`projects/docs/public/favicon.ico` — скопировать из `projects/showcase/public/favicon.ico`.

`projects/docs/src/app/app.config.ts`:

```ts
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withPreloading } from '@angular/router';
import {
  NG_DOC_DEFAULT_PAGE_PROCESSORS,
  NG_DOC_DEFAULT_PAGE_SKELETON,
  NgDocDefaultSearchEngine,
  NgDocPreloadingStrategy,
  provideMainPageProcessor,
  provideNgDocApp,
  provideNgDocTitle,
  providePageSkeleton,
  provideSearchEngine,
} from '@ng-doc/app';
import { NG_DOC_ROUTING, provideNgDocContext } from '@ng-doc/generated';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { muiProviders } from '@showcase/examples/theme-settings';
import { routes } from './app.routes';
import { provideLocaleFromUrl } from './locale-from-url';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      [...routes, ...NG_DOC_ROUTING],
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withPreloading(NgDocPreloadingStrategy),
    ),
    // ng-doc регистрирует HTTP-интерсептор.
    provideHttpClient(withInterceptorsFromDi()),
    provideNgDocContext(),
    provideNgDocApp({
      contentAnchorScrolling: true,
      contentScrollPositionRestoration: 'enabled',
    }),
    provideSearchEngine(NgDocDefaultSearchEngine),
    providePageSkeleton(NG_DOC_DEFAULT_PAGE_SKELETON),
    provideMainPageProcessor(NG_DOC_DEFAULT_PAGE_PROCESSORS),
    provideNgDocTitle(({ page, title }) => (page ? `${page} · ngx-react-interop` : title)),
    // Корневые React-провайдеры для всех демок сайта. StrictMode — решение Р8.
    provideReactInterop(muiProviders, withStrictMode()),
    provideLocaleFromUrl(),
  ],
};
```

`projects/docs/src/app/app.config.server.ts`:

```ts
import { type ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/ssr';
import { provideReactInteropServer } from 'ngx-react-interop/server';
import { appConfig } from './app.config';

// Маршруты пререндерит ng-doc, поэтому withRoutes() здесь не нужен (ср. projects/ssr-app).
const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(), provideReactInteropServer({ timeout: 5000 })],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

`projects/docs/src/app/app.ts`:

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import {
  NgDocNavbarComponent,
  NgDocRootComponent,
  NgDocSidebarComponent,
  NgDocThemeToggleComponent,
} from '@ng-doc/app';
import { LanguageSwitcher } from './language-switcher';

@Component({
  selector: 'docs-root',
  imports: [
    RouterLink,
    RouterOutlet,
    NgDocRootComponent,
    NgDocNavbarComponent,
    NgDocSidebarComponent,
    NgDocThemeToggleComponent,
    LanguageSwitcher,
  ],
  template: `
    <ng-doc-root>
      <ng-doc-navbar>
        <a ngDocNavbarLeft routerLink="/">ngx-react-interop</a>
        <docs-language-switcher ngDocNavbarRight />
        <ng-doc-theme-toggle ngDocNavbarRight />
        <a
          ngDocNavbarRight
          href="https://github.com/mokeev1995/ngx-react-interop"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
      </ng-doc-navbar>
      <ng-doc-sidebar />
      <router-outlet />
    </ng-doc-root>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
```

### 6.7 ESLint, Prettier, .gitignore

`eslint.config.js` — в блок `ignores` добавить `'ng-doc/**'` и `'.cache/**'`; добавить новый блок
после блока showcase:

```js
{
  files: ['projects/docs/**/*.ts'],
  rules: {
    '@angular-eslint/directive-selector': [
      'error',
      { type: 'attribute', prefix: ['docs'], style: 'camelCase' },
    ],
    '@angular-eslint/component-selector': [
      'error',
      { type: 'element', prefix: ['docs', 'demo'], style: 'kebab-case' },
    ],
  },
},
```

`.prettierignore` — добавить `ng-doc`, `.cache` и `projects/docs/docs/**/*.md` (Prettier не понимает
Nunjucks и ломает строки вида `{% for … %}`; код внутри страниц форматирует сам ng-doc).

`.gitignore` — добавить:

```gitignore
# NgDoc (generated)
/ng-doc
/.cache/ng-doc
```

**Критерии приёмки фазы 1:** `npm run docs:generate` создаёт `ng-doc/docs/index.ts`;
`npm run docs` поднимает сайт на `http://localhost:4300` (пустой сайдбар — страниц ещё нет);
`npm run typecheck` и `npm run lint` зелёные.

## 7. Фаза 2. Двуязычность

### 7.1 `projects/docs/src/app/locale-from-url.ts`

```ts
import { PlatformLocation } from '@angular/common';
import {
  DestroyRef,
  type EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { locale, type LocaleId } from '@showcase/i18n/locale';

/**
 * Язык из пути. Путь страницы демки — `demo-preview/<язык>/…`, поэтому ищем сегмент в любом месте,
 * а не только первый.
 */
export function localeFromPath(path: string): LocaleId {
  return path.split(/[/?#]/).includes('ru') ? 'ru' : 'en';
}

/**
 * Держит сигнал `locale` showcase в соответствии с URL: примеры и демки берут из него тексты
 * (`t()` / `useT()`). Первое присваивание — до первого рендера, поэтому работает и в пререндере.
 */
export function provideLocaleFromUrl(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    locale.set(localeFromPath(inject(PlatformLocation).pathname));

    const router = inject(Router, { optional: true });
    if (!router) return;
    const subscription = router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) locale.set(localeFromPath(event.urlAfterRedirects));
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  });
}
```

### 7.2 Языковые категории

`projects/docs/docs/en/ng-doc.category.ts`:

```ts
import type { NgDocCategory } from '@ng-doc/core';

const EnglishCategory: NgDocCategory = {
  title: 'English',
  route: 'en',
  order: 1,
  expandable: true,
  expanded: true,
};

export default EnglishCategory;
```

`projects/docs/docs/ru/ng-doc.category.ts`:

```ts
import type { NgDocCategory } from '@ng-doc/core';
import { provideNgDocTexts } from '@ng-doc/app';
import { NG_DOC_TEXTS_RU } from '@ng-doc/app/texts/ru';

const RussianCategory: NgDocCategory = {
  title: 'Русский',
  route: 'ru',
  order: 2,
  expandable: true,
  // Тексты интерфейса ng-doc (поиск, демки, оглавление, API) — по-русски для всей ветки.
  providers: [provideNgDocTexts(NG_DOC_TEXTS_RU)],
};

export default RussianCategory;
```

Известное ограничение: навбар и сайдбар создаются в корневом инжекторе, поэтому placeholder поиска в
навбаре остаётся английским. Заголовки в сайдбаре — это `title` страниц, они переведены. Записать это
ограничение в ADR 0014.

### 7.3 Переключатель языка

`projects/docs/src/app/language-switcher.ts`:

```ts
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { locales, type LocaleId } from '@showcase/i18n/locale';
import { localeFromPath } from './locale-from-url';

/** Ведёт на зеркальную страницу другого языка: меняется только первый сегмент пути. */
@Component({
  selector: 'docs-language-switcher',
  imports: [RouterLink],
  template: `
    @for (option of options; track option.id) {
      <a
        [routerLink]="target(option.id)"
        [attr.aria-current]="option.id === current() ? 'true' : null"
        >{{ option.label }}</a
      >
    }
  `,
  styles: `
    :host {
      display: flex;
      gap: 8px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly options = Object.entries(locales).map(([id, label]) => ({
    id: id as LocaleId,
    label,
  }));
  protected readonly current = computed(() => localeFromPath(this.url()));

  protected target(id: LocaleId): string {
    const url = this.url();
    return /^\/(en|ru)(\/|$)/.test(url) ? url.replace(/^\/(en|ru)/, `/${id}`) : `/${id}`;
  }
}
```

### 7.4 Лендинг (`/`)

`projects/docs/src/app/app.routes.ts`:

```ts
import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./landing/landing').then((m) => m.Landing),
    title: 'ngx-react-interop',
  },
];
```

`projects/docs/src/app/landing/landing.ts` — компонент с двумя ссылками (`/en/introduction`,
`/ru/introduction`), коротким описанием библиотеки на двух языках и редиректом в `afterNextRender`:
если `navigator.language` начинается с `ru`, перейти на `/ru/introduction`, иначе на
`/en/introduction`. `ChangeDetectionStrategy.OnPush`, `RouterLink`. Редирект только в браузере, так
что пререндеренный `/index.html` остаётся осмысленной страницей выбора языка.

**Критерии приёмки фазы 2:** `/` показывает лендинг и уводит на язык браузера; в сайдбаре две
категории; на русской странице (временной, создать для проверки) оглавление называется «На этой
странице», placeholder демки — по-русски; переключатель переносит с `/en/X` на `/ru/X`.

## 8. Фаза 3. API-референс

`projects/docs/docs/api/ng-doc.api.ts`:

```ts
import type { NgDocApi } from '@ng-doc/core';

/** Публичный API библиотеки: по странице на каждый экспорт точек входа. */
const api: NgDocApi = {
  title: 'API Reference',
  route: 'api',
  keyword: 'ApiReference',
  order: 3,
  scopes: [
    {
      name: 'ngx-react-interop',
      route: 'core',
      order: 1,
      include: 'projects/ngx-react-interop/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/react',
      route: 'react',
      order: 2,
      include: 'projects/ngx-react-interop/react/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/forms',
      route: 'forms',
      order: 3,
      include: 'projects/ngx-react-interop/forms/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/router',
      route: 'router',
      order: 4,
      include: 'projects/ngx-react-interop/router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/react-router',
      route: 'react-router',
      order: 5,
      include: 'projects/ngx-react-interop/react-router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/tanstack-router',
      route: 'tanstack-router',
      order: 6,
      include: 'projects/ngx-react-interop/tanstack-router/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/testing',
      route: 'testing',
      order: 7,
      include: 'projects/ngx-react-interop/testing/src/public-api.ts',
    },
    {
      name: 'ngx-react-interop/server',
      route: 'server',
      order: 8,
      include: 'projects/ngx-react-interop/server/src/public-api.ts',
    },
  ],
};

export default api;
```

Глоб указывает только `public-api.ts`: ng-doc идёт по его реэкспортам, внутренние файлы в API не
попадают. Экспорты с `@internal` и `ɵ`-экспорты страниц не получают (`excludeInternal` в TypeDoc
делал то же).

Удалить: `typedoc.json`, скрипт `docs:api`, зависимость `typedoc`, упоминание `npm run docs:api` в
`README.md`, `.claude/skills/verify/SKILL.md`, `CLAUDE.md`, `docs/plan.md`.

**Критерии приёмки фазы 3:** после `npm run docs` открывается `/api`, в нём 8 групп; страница
`provideReactInterop` показывает описание из TSDoc, сигнатуру и `@example`; инлайн-код
`` `provideReactInterop` `` в любом гайде превращается в ссылку.

## 9. Фаза 4. Демки

### 9.1 Правила

1. Файл: `projects/docs/docs/demos/<area>/<kebab-name>.ts`, один экспортируемый компонент,
   `selector: 'demo-<kebab-name>'`, `ChangeDetectionStrategy.OnPush`, standalone.
2. Демка **не содержит нового примерного кода**: импортирует мост/пример из `@showcase/...` и
   задаёт фиксированные входы. Тексты — только через `t()` (`protected readonly t = t`) или
   `useT()` внутри React-компонентов (правило ADR 0012 остаётся в силе).
3. Исходники, которые должен видеть читатель, добавляются сниппетами из реальных файлов — в начале
   файла демки:

   ```ts
   // snippet-from-file="../../../../showcase/src/bridges/mui/button.ts" "mui-button.ts" icon="angular"
   // snippet-from-file="../../../../showcase/src/examples/theme-settings.ts" "theme-settings.ts"
   ```

   Путь — относительно файла демки. Шаблон самой демки показывается как её собственный исходник.

4. Никаких `?raw` + `sourceCode()`: это было нужно только Storybook.
5. Регистрация: в `ng-doc.page.ts` страницы — `demos: { ButtonDemo, ChipDemo }`, в markdown —
   `{{ NgDocActions.demo("ButtonDemo") }}`. Один и тот же класс можно зарегистрировать на нескольких
   страницах (в т.ч. на en и ru).

### 9.2 Таблица демок

Все 29 демок, по одной на стори (стори-варианты `*Russian` отдельных демок не требуют: язык
переключается сайтом). Колонка «Режим»: `page` — в странице, `isolated` — изолированная (iframe),
`children` — требует дочерних маршрутов страницы (см. 9.3).

| №   | Стори (Storybook)                              | Класс демки               | Переиспользует (`@showcase/...`)                                  | Страница-гайд (раздел)               | Режим    |
| --- | ---------------------------------------------- | ------------------------- | ----------------------------------------------------------------- | ------------------------------------ | -------- |
| 1   | Bridges/Inputs and outputs → Button            | `ButtonDemo`              | `bridges/mui/button`                                              | getting-started, bridging-components | page     |
| 2   | Bridges/Inputs and outputs → Chip              | `ChipDemo`                | `bridges/mui/chip`                                                | bridging-components                  | page     |
| 3   | Bridges/Two-way binding (model) → Slider       | `SliderDemo`              | `bridges/mui/slider`, `examples/loudness`                         | bridging-components                  | page     |
| 4   | Bridges/Ad-hoc react-component → Chip          | `AdHocChipDemo`           | `ReactComponentHost`, `@mui/material/Chip`                        | bridging-components                  | page     |
| 5   | Bridges/Ref → Focus                            | `RefFocusDemo`            | `bridges/mui/button`, `examples/send-button`                      | bridging-components                  | page     |
| 6   | Bridges/Props from directives → Loading        | `PropsFromDirectivesDemo` | `bridges/mui/busy`, `examples/upload`                             | bridging-components                  | page     |
| 7   | Bridges/Collected children → Tabs              | `CollectedChildrenDemo`   | `bridges/mui/tabs`, `examples/mail-tabs`                          | bridging-components                  | page     |
| 8   | Content/Children (ng-content) → ButtonContent  | `ChildrenDemo`            | `bridges/mui/button`, `examples/icon`                             | content-and-angular-in-react         | page     |
| 9   | Content/Slots and render props → NamedSlots    | `NamedSlotsDemo`          | `bridges/mui/chip`, `examples/status-chip`                        | content-and-angular-in-react         | page     |
| 10  | Content/Slots and render props → RenderProp    | `RenderPropDemo`          | `examples/price-tag`, `examples/product`                          | content-and-angular-in-react         | page     |
| 11  | Content/Option templates → Autocomplete        | `OptionTemplatesDemo`     | `bridges/mui/autocomplete`, `examples/country-picker`             | content-and-angular-in-react         | page     |
| 12  | Content/Nested bridges → ListAndRadioGroup     | `NestedBridgesDemo`       | `bridges/mui/list`, `bridges/mui/radio`, `examples/folders`       | content-and-angular-in-react         | page     |
| 13  | Content/Dialog (portal to body) → DeleteConf.  | `DialogDemo`              | `bridges/mui/dialog`, `examples/delete-dialog`                    | content-and-angular-in-react         | page     |
| 14  | Angular in React/AngularComponent → PriceTag   | `AngularComponentDemo`    | `examples/product-card.tsx`, `examples/price-tag`                 | content-and-angular-in-react         | page     |
| 15  | Angular data in React/Dependency injection     | `DependencyInjectionDemo` | `examples/notifier`, `examples/notification-snackbar.tsx`         | angular-data-in-react                | page     |
| 16  | Angular data in React/Signals → SharedCounter  | `SignalsDemo`             | `examples/counter`, `examples/counter-card.tsx`                   | angular-data-in-react                | page     |
| 17  | Angular data in React/Observables → Progress   | `ObservablesDemo`         | `examples/upload-progress.tsx`                                    | angular-data-in-react                | page     |
| 18  | Angular data in React/Resources → UserList     | `ResourcesDemo`           | `examples/user-directory`, `examples/user-list.tsx`               | angular-data-in-react                | page     |
| 19  | Contexts/Root providers → Theme                | `RootProvidersDemo`       | `examples/theme-controls`, `examples/theme-settings`              | react-contexts                       | page     |
| 20  | Contexts/Nested scope → SectionTheme           | `NestedScopeDemo`         | `examples/themed-section`                                         | react-contexts                       | page     |
| 21  | Contexts/Route scope → LazyRoute               | `RouteScopeDemo`          | `examples/route-scopes`, `examples/admin-page`                    | react-contexts                       | children |
| 22  | Contexts/Strict mode → Enabled                 | `StrictModeDemo`          | `bridges/mui/button`, `examples/volume`                           | react-contexts                       | page     |
| 23  | Core/Error handling → RenderError              | `ErrorHandlingDemo`       | `examples/error-log`, `examples/unstable-card.tsx`                | react-contexts (раздел «Ошибки»)     | isolated |
| 24  | Forms/Reactive forms → TextField               | `ReactiveFormsDemo`       | `bridges/mui/text-field`, `examples/profile-form`                 | forms                                | page     |
| 25  | Forms/Signal Forms → Signup                    | `SignalFormsDemo`         | `examples/signup-form`                                            | forms                                | page     |
| 26  | Routing/Angular Router in React → TabsAndGuard | `AngularRouterDemo`       | `examples/router-demo`, `examples/router-nav.tsx`                 | routing                              | children |
| 27  | Routing/React Router → SubApp                  | `ReactRouterDemo`         | `examples/catalog-shell`, `examples/catalog-app.tsx`              | routing                              | children |
| 28  | Routing/TanStack Router → SubApp               | `TanStackRouterDemo`      | `examples/tanstack-shell`, `examples/tanstack-app.tsx`            | routing                              | children |
| 29  | SSR/Server output → Prerendered                | `ServerOutputDemo`        | `examples/server-output` + `stories/ssr/fixtures/*.html` (`?raw`) | server-rendering                     | page     |

Шаблон демки (образец, по нему делать остальные):

```ts
// projects/docs/docs/demos/bridges/button.ts
// snippet-from-file="../../../../showcase/src/bridges/mui/button.ts" "mui-button.ts" icon="angular"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { t } from '@showcase/i18n/t';

/** Сигнальные input() становятся props, output() `clicked` — обработчиком MUI `onClick`. */
@Component({
  selector: 'demo-button',
  imports: [MuiButton],
  template: `
    <mui-button
      [label]="t('ref.label')"
      variant="contained"
      (clicked)="clicks.update((n) => n + 1)"
    />
    <p role="status">{{ clicks() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemo {
  protected readonly t = t;
  protected readonly clicks = signal(0);
}
```

### 9.3 Демки с дочерними маршрутами (№21, 26–28)

Эти примеры в Storybook получали свой `provideRouter(...)` + `provideLocationMocks()` на уровне
приложения стори. В ng-doc Router уже есть в корне, поэтому маршруты примера монтируются **дочерними
к маршруту страницы**:

```ts
// projects/docs/docs/en/guides/routing/ng-doc.page.ts
import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { AngularRouterDemo } from '../../../demos/routing/angular-router';
import { ReactRouterDemo } from '../../../demos/routing/react-router';
import { TanStackRouterDemo } from '../../../demos/routing/tanstack-router';
import { routingDemoRoutes } from '../../../demos/routing/routes';

const RoutingPage: NgDocPage = {
  title: 'Routing',
  mdFile: './index.md',
  category: GuidesCategory,
  order: 7,
  // Демки навигируют по своим дочерним маршрутам страницы, URL остаётся внутри страницы.
  route: { path: 'routing', children: routingDemoRoutes },
  disableFullscreenRoutes: true,
  demos: { AngularRouterDemo, ReactRouterDemo, TanStackRouterDemo },
};

export default RoutingPage;
```

`projects/docs/docs/demos/routing/routes.ts` — префиксует маршруты примеров, чтобы они не
конфликтовали между собой и со страницей:

```ts
import type { Routes } from '@angular/router';
import { routerDemoRoutes } from '@showcase/examples/router-demo';
import { catalogRoutes } from '@showcase/examples/catalog-shell';

export const routingDemoRoutes: Routes = [
  { path: 'angular-router', children: routerDemoRoutes },
  { path: 'react-router', children: catalogRoutes },
  // … tanstack
];
```

Каждая такая демка в `ngOnInit`/эффекте делает `router.navigateByUrl('<путь страницы>/angular-router')`
относительно себя (использовать `ActivatedRoute` + `relativeTo`), внутри — `<router-outlet />`.
Пререндер такие маршруты с `**` пропускает — это нормально, сама страница пререндерится.

Если фаза 0 показала, что схема не работает, — «План Б» (раздел 13, Р-риск 3).

### 9.4 `projects/docs/docs/demo.providers.ts`

```ts
import { ErrorHandler } from '@angular/core';
import type { NgDocDemoProviders } from '@ng-doc/core';
import { provideReactInterop, withStrictMode } from 'ngx-react-interop';
import { muiProviders } from '@showcase/examples/theme-settings';
import { ErrorLog } from '@showcase/examples/error-log';
import { provideLocaleFromUrl } from '../src/app/locale-from-url';

/**
 * Провайдеры страниц изолированных демок (у них своё приложение Angular).
 * `ErrorLog` вместо `ErrorHandler` нужен демке «Обработка ошибок» и безвреден для остальных:
 * на странице демки всегда одна демка.
 */
const providers: NgDocDemoProviders = [
  provideReactInterop(muiProviders, withStrictMode()),
  provideLocaleFromUrl(),
  { provide: ErrorHandler, useExisting: ErrorLog },
];

export default providers;
```

**Критерии приёмки фазы 4:** `npm run docs` — каждая из 29 демок открывается на своей странице,
рендерит MUI, её вкладки исходников показывают реальный код моста/примера; в консоли браузера нет
ошибок и предупреждений React (кроме известных MUI); демка №23 ловит ошибку React в лог; демки
21, 26–28 навигируют внутри страницы.

## 10. Фаза 5. Перенос гайдов

### 10.1 Таблица страниц

Источник → две страницы. Каждая страница — папка с `ng-doc.page.ts` и `index.md`.

| Источник (`projects/showcase/src/stories/…`) | en-папка                                 | ru-папка                        | keyword (en / ru)                               | order | Демки  |
| -------------------------------------------- | ---------------------------------------- | ------------------------------- | ----------------------------------------------- | ----- | ------ |
| `Introduction.mdx`                           | `en/introduction`                        | `ru/introduction`               | `IntroductionPage` / `IntroductionRuPage`       | 1     | —      |
| `getting-started.mdx`                        | `en/getting-started`                     | `ru/getting-started`            | `GettingStartedPage` / `GettingStartedRuPage`   | 2     | 1      |
| `guides/core-concepts.mdx`                   | `en/guides/core-concepts`                | `ru/guides/core-concepts`       | `CoreConceptsPage` / `CoreConceptsRuPage`       | 1     | —      |
| `guides/bridging-components.mdx`             | `en/guides/bridging-components`          | `ru/guides/bridging-components` | `BridgingComponentsPage` / `…RuPage`            | 2     | 1–7    |
| `guides/content-and-angular-in-react.mdx`    | `en/guides/content-and-angular-in-react` | `ru/…`                          | `ContentPage` / `ContentRuPage`                 | 3     | 8–14   |
| `guides/angular-data-in-react.mdx`           | `en/guides/angular-data-in-react`        | `ru/…`                          | `AngularDataPage` / `AngularDataRuPage`         | 4     | 15–18  |
| `guides/react-contexts.mdx`                  | `en/guides/react-contexts`               | `ru/…`                          | `ReactContextsPage` / `ReactContextsRuPage`     | 5     | 19–23  |
| `guides/forms.mdx`                           | `en/guides/forms`                        | `ru/…`                          | `FormsPage` / `FormsRuPage`                     | 6     | 24, 25 |
| `guides/routing.mdx`                         | `en/guides/routing`                      | `ru/…`                          | `RoutingPage` / `RoutingRuPage`                 | 7     | 26–28  |
| `guides/server-rendering.mdx`                | `en/guides/server-rendering`             | `ru/…`                          | `ServerRenderingPage` / `ServerRenderingRuPage` | 8     | 29     |
| `guides/compatibility.mdx`                   | `en/guides/compatibility`                | `ru/…`                          | `CompatibilityPage` / `CompatibilityRuPage`     | 9     | —      |
| `guides/testing.mdx`                         | `en/guides/testing`                      | `ru/…`                          | `TestingPage` / `TestingRuPage`                 | 10    | —      |
| `guides/recipes.mdx`                         | `en/guides/recipes`                      | `ru/…`                          | `RecipesPage` / `RecipesRuPage`                 | 11    | —      |
| `guides/troubleshooting.mdx`                 | `en/guides/troubleshooting`              | `ru/…`                          | `TroubleshootingPage` / `TroubleshootingRuPage` | 12    | —      |
| (новая)                                      | `en/examples`                            | `ru/examples`                   | `ExamplesPage` / `ExamplesRuPage`               | 4     | —      |

`ng-doc.category.ts` в `en/guides` и `ru/guides`: `{ title: 'Guides' | 'Руководства', route: 'guides', order: 3, expandable: true, expanded: true, category: <язык> }`.

### 10.2 Правила конвертации MDX → Markdown

Делать строго по списку, страница за страницей:

1. Разрезать файл по `<En>…</En>` и `<Ru>…</Ru>`: английское тело → `en/.../index.md`, русское →
   `ru/.../index.md`. Теги `<En>`, `<Ru>`, `import { Meta, Canvas } …`, `<Meta title=… />` удалить.
2. В начало каждого `index.md` добавить front matter:

   ```markdown
   ---
   keyword: BridgingComponentsPage
   ---
   ```

3. Первый `# Заголовок` из тела **убрать**: заголовок страницы рисует ng-doc из `title`.
4. `<Canvas of={X.Y} sourceState="shown" />` → `{{ NgDocActions.demo("<КлассДемки>", { expanded: true }) }}`
   (по таблице 9.2). `expanded: true` сохраняет поведение `sourceState="shown"` — демка открывается
   на исходнике.
5. Блоки кода: вместо вставленного вручную кода использовать реальные файлы, где это возможно:

   ````markdown
   ```typescript name="mui-button.ts" file="../../../../showcase/src/bridges/mui/button.ts"

   ```
   ````

   Короткие иллюстративные фрагменты (3–10 строк: `app.config.ts`, шаблон использования) оставить
   инлайном, добавив `name="app.config.ts"`.

6. Таблицы: в ng-doc GFM работает, поэтому списки-заменители таблиц из MDX можно (и нужно, где это
   была таблица по смыслу) вернуть в таблицы. Правило «никаких таблиц» из `write-docs` снимается.
7. Перекрёстные ссылки: курсив вида `_Guides / Bridging components_` → ключевое слово своего языка:
   `` `*BridgingComponentsPage` `` (в ru-теле — `` `*BridgingComponentsRuPage` ``).
8. Имена API в тексте оставить инлайн-кодом: ng-doc сам свяжет их со страницами API
   (`` `provideReactInterop` ``, `` `useSignal` ``). Проверить, что имя написано точно, иначе ссылки
   не будет (ошибки сборки при этом не будет — только для `*`-ключевых слов).
9. Предупреждения/заметки: `> **Note**` / `> **Warning**` поддерживаются (callouts).
10. Если в тексте есть `{{` или `{%` (например в шаблонах Angular внутри блока кода) — обернуть
    блок в `{% raw %}` / `{% endraw %}`, иначе Nunjucks попытается его выполнить.
11. Упоминания Storybook переписать: читателю теперь предлагается этот сайт и `npm start`
    (showcase-приложение). Фраза про «переключение языка глобусом в тулбаре» → про переключатель в
    навбаре.

Образец `ng-doc.page.ts` гайда:

```ts
import type { NgDocPage } from '@ng-doc/core';
import GuidesCategory from '../ng-doc.category';
import { ButtonDemo } from '../../../demos/bridges/button';
import { ChipDemo } from '../../../demos/bridges/chip';

/** Входы, выходы, двусторонняя привязка, ref и props из директив. */
const BridgingComponentsPage: NgDocPage = {
  title: 'Bridging components',
  mdFile: './index.md',
  category: GuidesCategory,
  order: 2,
  demos: { ButtonDemo, ChipDemo /* … */ },
};

export default BridgingComponentsPage;
```

### 10.3 Страница «Examples / Примеры»

`projects/docs/docs/scenario-pages.ts`:

```ts
/**
 * Сценарий → страницы документации. Поле `name` должно совпадать с `Scenario.name` из
 * `@showcase/stories/scenarios` (проверяет `test/docs-structure.spec.ts`).
 */
export interface ScenarioPage {
  readonly name: string;
  readonly nameRu: string;
  /** Ключевое слово английской страницы, например `*BridgingComponentsPage`. */
  readonly en: string;
  /** Ключевое слово русской страницы. */
  readonly ru: string;
  /** Класс демки из таблицы 9.2, если у сценария есть живая демка. */
  readonly demo?: string;
}

export const scenarioPages: readonly ScenarioPage[] = [
  {
    name: 'Inputs → props, outputs → callbacks',
    nameRu: 'Входы → props, выходы → callbacks',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'ButtonDemo',
  },
  // … по одной записи на каждый сценарий из scenarios.ts (24 записи)
];
```

`projects/docs/docs/en/examples/ng-doc.page.ts`:

```ts
import type { NgDocPage } from '@ng-doc/core';
import EnglishCategory from '../ng-doc.category';
import { scenarioPages } from '../../scenario-pages';

/** Every supported scenario, with the guide that explains it and its live demo. */
const ExamplesPage: NgDocPage = {
  title: 'Examples',
  mdFile: './index.md',
  category: EnglishCategory,
  order: 4,
  data: { scenarios: scenarioPages },
};

export default ExamplesPage;
```

`projects/docs/docs/en/examples/index.md`:

```twig
---
keyword: ExamplesPage
---

Every scenario the library supports, the guide that explains it and its demo.

{% for scenario in NgDocPage.data.scenarios %}
- **{{ scenario.name }}** — `{{ scenario.en }}`{% if scenario.demo %}, demo `{{ scenario.demo }}`{% endif %}
{% endfor %}
```

Русская страница — то же с `scenario.nameRu` и `scenario.ru`.

Список, а не таблица: строка таблицы с тегом `{% for %}` ломается при форматировании Prettier.
Поэтому же в фазе 1 в `.prettierignore` добавляется `projects/docs/docs/**/*.md` — Prettier не
понимает Nunjucks. Код внутри страниц это не портит: сниппеты и подписи API ng-doc форматирует сам,
конфигурацией Prettier этого workspace.

**Критерии приёмки фазы 5:** `npm run docs:build` проходит (а значит все `*`-ссылки и якоря
существуют); в сайдбаре 14 страниц на язык + «Examples»; ни на одной странице нет остатков MDX
(`<Canvas`, `<En>`, `<Meta`), что проверяется `grep` по `projects/docs/docs`.

## 11. Фаза 6. Playgrounds

Добавить 4 playground-а взамен Storybook Controls (страница `bridging-components`, оба языка):

```ts
playgrounds: {
  ButtonPlayground: {
    target: MuiButton,
    template: `<ng-doc-selector label="Save" variant="contained" />`,
  },
  ChipPlayground: { target: MuiChip, template: `<ng-doc-selector label="Angular" />` },
  SliderPlayground: { target: MuiSlider, template: `<ng-doc-selector />` },
  TextFieldPlayground: { target: MuiTextField, template: `<ng-doc-selector label="Name" />` },
},
```

В markdown: `{{ NgDocActions.playground("ButtonPlayground") }}`. Проверить, что контролы выводятся
из сигнальных `input()` моста; для `output()` контролов нет — это нормально.

**Критерии приёмки:** контролы меняют компонент MUI на месте (без перемонтирования: состояние не
сбрасывается), значения по умолчанию соответствуют `template`.

## 12. Фаза 7. Тесты, гейты и скрипты

### 12.1 `package.json` — скрипты

```json
"docs": "ng serve docs",
"docs:generate": "ng-doc generate --project docs --config projects/docs/ng-doc.config.ts --output-root ng-doc/docs",
"docs:build": "ng build docs",
"test:docs": "npm run docs:build && vitest run --config projects/docs/vitest.docs.config.mts",
"verify": "npm run format:check && npm run lint && npm run docs:generate && npm run typecheck && npm run test:coverage && npm test && npm run build && npm run check:package && npm run build-storybook && npm run test:stories && npm run test:ssr && npm run test:docs"
```

Удалить `docs:api`. В `engines` корневого `package.json` поднять `node` до `>=24.15.0` (требование
ng-doc; на библиотеку это не влияет — у неё свой `package.json`).

### 12.2 Структурный тест

`projects/docs/test/docs-structure.spec.ts` (vitest, окружение node, только файловая система —
никакой компиляции Angular). Проверки:

1. **Зеркальность:** множество относительных путей папок внутри `docs/en` равно множеству внутри
   `docs/ru`; в каждой папке-странице есть ровно `ng-doc.page.ts` и `index.md`.
2. **Ключевые слова:** в каждом `docs/en/**/index.md` есть front matter `keyword: X` с `X`,
   оканчивающимся на `Page` и не на `RuPage`; в зеркальном ru-файле — то же имя с суффиксом
   `RuPage`; все ключевые слова уникальны.
3. **Покрытие сценариев:** имена в `scenarioPages` (парсить файл регуляркой или импортировать —
   файл не тянет Angular) совпадают один-к-одному с `name` из
   `projects/showcase/src/stories/scenarios.ts`.
4. **Демки зарегистрированы:** каждый класс, экспортируемый из `docs/demos/**/*.ts`, упоминается
   хотя бы в одном `docs/en/**/ng-doc.page.ts` и хотя бы в одном `docs/ru/**/ng-doc.page.ts`.
5. **Нет остатков MDX:** ни в одном `index.md` нет `<Canvas`, `<En>`, `<Ru>`, `<Meta`,
   `sourceState`.

### 12.3 E2E по собранному сайту

`projects/docs/e2e/server.ts` — global setup: поднять статический сервер (`express`, уже в
devDependencies) на `dist/docs/browser`, порт 4401, с фолбэком на `index.csr.html`.

`projects/docs/e2e/prerender.e2e.ts` — чтение файлов `dist/docs/browser` (по образцу
`projects/ssr-app/e2e/prerender.e2e.ts`):

1. `en/guides/bridging-components/index.html` содержит `MuiButton-root` → мосты пререндерятся;
2. `ru/guides/bridging-components/index.html` содержит русскую строку из `messages.ts` →
   `locale` синхронизируется на сервере;
3. `en/introduction/index.html` и `ru/introduction/index.html` существуют;
4. `index.html` (лендинг) и `index.csr.html` существуют;
5. `prerendered-routes.json` содержит маршрут с `provideReactInterop` → страницы API пререндерены;
6. ни в одном пререндеренном файле нет `nri-ssr-portal` (остатков маркеров).

`projects/docs/e2e/site.e2e.ts` — Playwright (по образцу `projects/ssr-app/e2e/takeover.e2e.ts`):

1. открыть `/en/guides/bridging-components/`: нет ошибок/предупреждений в консоли, клик по кнопке
   MUI работает, playground меняет label;
2. переключатель языка ведёт с `/en/guides/forms/` на `/ru/guides/forms/`, и на русской странице
   оглавление называется «На этой странице»;
3. поиск по слову `provideReactInterop` даёт результат-страницу API;
4. изолированная демка (`ErrorHandlingDemo`) грузится в iframe и показывает ошибку в логе.

`projects/docs/vitest.docs.config.mts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['projects/docs/test/**/*.spec.ts', 'projects/docs/e2e/**/*.e2e.ts'],
    globalSetup: ['projects/docs/e2e/server.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
```

**Критерии приёмки фазы 7:** `npm run verify` проходит целиком на чистом клоне (после
`npx playwright install chromium`).

## 13. Фаза 8. Деплой

### 13.1 `.github/workflows/release.yml`

Заменить job `storybook` на:

```yaml
docs:
  name: Deploy documentation to GitHub Pages
  needs: publish
  runs-on: ubuntu-latest
  permissions:
    pages: write
    id-token: write
  environment:
    name: github-pages
  steps:
    - uses: actions/checkout@v5
    - uses: actions/setup-node@v5
      with:
        node-version: 24
        cache: npm
    - run: npm ci
    - run: npm run docs:build
      env:
        DOCS_BASE_HREF: /ngx-react-interop/
    # GitHub Pages не имеет фолбэка: отдаём версию без пререндера для непререндеренных маршрутов.
    - run: |
        cp dist/docs/browser/index.csr.html dist/docs/browser/404.html
        touch dist/docs/browser/.nojekyll
    - uses: actions/upload-pages-artifact@v4
      with:
        path: dist/docs/browser
    - uses: actions/deploy-pages@v4
```

Storybook в релизном workflow больше не собирается и не деплоится (в `verify` остаётся как гейт).

### 13.2 `.github/workflows/ci.yml`

Менять не нужно: `npm run verify` уже включает `docs:build` и `test:docs`. Учесть, что job `verify`
станет дольше примерно на 3–6 минут.

**Критерии приёмки фазы 8:** локально `DOCS_BASE_HREF=/ngx-react-interop/ npm run docs:build` даёт
`dist/docs/browser` с `<base href="/ngx-react-interop/">` во всех страницах; сайт, отданный из
подпути (например `npx http-server dist/docs -p 8080` и открыть `/ngx-react-interop/`), работает:
навигация, поиск, демки, перезагрузка страницы.

## 14. Фаза 9. Чистка Storybook

1. Удалить `projects/showcase/src/stories/Introduction.mdx`,
   `projects/showcase/src/stories/getting-started.mdx`,
   `projects/showcase/src/stories/guides/` (12 файлов).
2. Удалить `projects/showcase/src/i18n/docs.tsx` (использовался только MDX).
3. `projects/showcase/.storybook/main.ts`: убрать `'../src/**/*.mdx'` из `stories`.
4. `projects/showcase/.storybook/preview.ts`: из `storySort.order` убрать `'Introduction'`,
   `'Getting started'`, `'Guides'` и вложенный список гайдов; оставить порядок групп сторей.
5. `projects/showcase/src/i18n/sidebar.ts`: удалить секцию `// Guides` и записи
   `Introduction`, `Guides`, `Getting started` (они больше не встречаются в заголовках сторей).
   Проверить `npm run test:stories -- --project storybook-ru`: матрица сценариев требует перевод
   только для реально существующих заголовков.
6. `@storybook/addon-docs` и `storybook-i18n` **оставить**: первый рисует панель исходников сторей,
   второй — переключатель языка для прогона сторей на двух языках.
7. Проверить, что ничто не импортирует удалённые файлы: `grep -rn "i18n/docs\|guides/" projects/showcase/src`.

**Критерии приёмки фазы 9:** `npm run build-storybook` и `npm run test:stories` зелёные; в сайдбаре
Storybook остались только группы сторей и `Internal`.

## 15. Фаза 10. Документация решений

1. **Новый ADR** `docs/adr/0014-docs-engine-ng-doc.md` (Status: Accepted). Решения:
   - публичная документация — ng-doc в `projects/docs`, Storybook — внутренний тестовый харнесс;
   - два зеркальных дерева страниц `/en`, `/ru`, `NG_DOC_TEXTS_RU` в `providers` русской категории,
     синхронизация сигнала `locale` с URL; известное ограничение: тексты навбара (поиск) остаются
     английскими;
   - демки — компоненты-обёртки над примерами showcase; код в документации берётся из реальных
     файлов (`file=`, `snippet-from-file`);
   - API-референс — `ng-doc.api.ts` из TSDoc, TypeDoc удалён;
   - весь сайт работает в `withStrictMode()`; изолированные демки — для случаев, требующих
     собственного корневого инжектора (`ErrorHandler`);
   - сайт пререндерится, деплой на Pages — `dist/docs/browser` + `404.html`.
2. `docs/adr/0005-toolchain.md`: добавить раздел «Обновление (ADR 0014)» — Storybook остаётся для
   тестов сценариев, публикация документации перешла на ng-doc.
3. `docs/adr/0012-storybook-localization.md`: пометить раздел про MDX `<En>/<Ru>` как заменённый ADR
   0014; правила `messages.ts` + `t()`/`useT()` остаются в силе и действуют теперь и для демок ng-doc.
4. `docs/adr/README.md`: добавить строку про 0014.
5. `CLAUDE.md`:
   - «Layout»: добавить `projects/docs/` с описанием;
   - таблица команд: добавить `npm run docs`, `npm run docs:build`, `npm run test:docs`,
     `npm run docs:generate`; убрать `docs:api`; поправить описание `build-storybook`;
   - «Definition of done»: вместо «working MUI story … + MDX guide section» — «стори Storybook с
     `play`-тестом и проверкой реактивности args **и** демка ng-doc + раздел гайда **на двух
     языках** + запись в матрице сценариев (`scenarios.ts` и `scenario-pages.ts`) + `CHANGELOG`»;
   - «Testing notes»: добавить подраздел ng-doc (генерация перед `typecheck`, пререндер демок,
     сломанное `*`-ключевое слово ломает сборку, демки — только `.ts`);
   - «Localization»: добавить, что гайды теперь живут в двух деревьях страниц ng-doc.
6. `.claude/skills/write-docs/SKILL.md`: переписать — правила ng-doc (страница, демка, сниппеты из
   файлов, ключевые слова, зеркальность языков, playground), правила сторей оставить как раздел
   «Внутренние тесты сценариев»; снять запрет на markdown-таблицы.
7. `.claude/skills/verify/SKILL.md`: обновить таблицу гейтов (добавить `docs:generate`,
   `test:docs`; убрать `docs:api`).
8. `.claude/skills/create-bridge/SKILL.md`: добавить шаг «демка ng-doc + раздел гайда на двух языках».
9. `.claude/skills/release/SKILL.md`: деплой документации теперь job `docs` (ng-doc), не Storybook.
10. `README.md`, раздел «Documentation»: ссылка на `https://mokeev1995.github.io/ngx-react-interop/`,
    команда `npm run docs`; про API-референс — «на сайте, раздел API Reference»; упоминание
    `npm run docs:api` убрать; Storybook описать как внутренний харнесс (`npm run storybook`).
11. `CHANGELOG.md`, раздел `## [Unreleased]` → `### Changed`:
    «Documentation site moved from Storybook to ng-doc (English/Russian, live MUI demos, API
    reference generated from TSDoc); Storybook stays as the internal scenario test harness.»
12. `docs/plan.md`: в «Фаза 9 — Storybook и документация» добавить ссылку на этот план и ADR 0014.

**Критерии приёмки фазы 10:** `npm run verify` зелёный; в репозитории нет упоминаний `typedoc` и
`docs:api` (`grep -rn "typedoc\|docs:api" --exclude-dir=node_modules .`).

## 16. Риски и планы Б

| Риск                                                                 | Признак                                                                | План Б                                                                                                                                                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Analog в хосте ng-doc не компилирует `.tsx`-примеры               | Ошибка сборки на демке с `.tsx` (фаза 0, п.2)                          | Остановиться и сообщить. Варианты: `esbuild`-опции в `createNgDocAngularPlugins`, либо перенос этих примеров в `.ts` с `createElement`                                                     |
| 2. Пререндер падает на какой-то демке                                | `docs:build` завершается ошибкой маршрута                              | Для этой демки — `isolated: true` (упавшая страница демки откатывается к клиентскому рендеру с предупреждением), либо `routeTimeout` в опциях билдера                                      |
| 3. Дочерние маршруты страницы не подходят для роутинговых демок      | Фаза 0, п.5 не работает                                                | Эти 4 демки — без живого примера: блок кода из реальных файлов + ссылка «запустить `npm start`» и на стори Storybook. Отметить в ADR 0014 как ограничение                                  |
| 4. `provideNgDocTexts` в `providers` категории не влияет на страницу | На `/ru/...` интерфейс по-английски                                    | Перейти на вариант «два билда по языку» (`onlyForTags: ['en'\|'ru']`, `--tags`, два job-а деплоя в `/` и `/ru`)                                                                            |
| 5. Prettier портит Nunjucks в `index.md`                             | Проверено: ломает строки таблиц с `{% for %}`                          | Снято в фазе 1: `projects/docs/docs/**/*.md` в `.prettierignore`                                                                                                                           |
| 6. `tsc -b` не видит `@ng-doc/generated` на чистом клоне             | `typecheck` падает до генерации                                        | `docs:generate` стоит в `verify` перед `typecheck`; дополнительно описать в `CONTRIBUTING.md` как первый шаг после `npm ci`                                                                |
| 7. Поиск смешивает языки                                             | Русские результаты в английском поиске                                 | Принятое ограничение (решение Р2). Если мешает — «два билда» (риск 4)                                                                                                                      |
| 8. Vite 8/Analog 2.9 конфликтуют со Storybook 10                     | `build-storybook` или `test:stories` падают после апдейта зависимостей | Зафиксировать `vite` и `@analogjs/vite-plugin-angular` на версиях, с которыми зелены оба (сейчас 8.4.0 / 2.9.8), и проверить `npm run verify` сразу после установки пакетов (конец фазы 1) |

## 17. Итоговый чек-лист

- [ ] Фаза 0: спайк пройден, `.tsx` компилируется, пререндер мостов работает
- [ ] Фаза 1: `projects/docs` поднимается, `lint`/`typecheck` зелёные, Storybook не сломан
- [ ] Фаза 2: `/`, `/en`, `/ru`, переключатель, русские тексты интерфейса
- [ ] Фаза 3: `/api` из TSDoc, TypeDoc удалён
- [ ] Фаза 4: 29 демок работают, вкладки исходников берут реальный код
- [ ] Фаза 5: 14 гайдов × 2 языка + «Examples», `docs:build` проходит (ссылки проверены)
- [ ] Фаза 6: 4 playground-а
- [ ] Фаза 7: `test:docs` (структура + пререндер + Playwright), `verify` обновлён и зелёный
- [ ] Фаза 8: деплой на Pages из ng-doc, проверено из подпути
- [ ] Фаза 9: MDX и `docs.tsx` удалены, Storybook — только стори
- [ ] Фаза 10: ADR 0014, обновлены 0005/0012, CLAUDE.md, 4 скилла, README, CHANGELOG, plan.md

> **Update:** the landing page at `/` was replaced by a redirect to `/en/introduction`; see ADR 0014.
