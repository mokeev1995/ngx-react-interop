# План: npm-библиотека `ngx-react-interop` — React-компоненты в Angular 22+

## Context

Angular-разработчикам нужен способ использовать готовые React-экосистемы (пример — `@mui/material`) в zoneless Angular-приложениях на сигналах без самописных обёрток в каждом проекте. Типичные проблемы: проброс inputs/outputs, React-контексты (ThemeProvider и т.п.), которые приходится дублировать на каждый «островок», доступ React-кода к Angular DI/сигналам/RxJS, проекция контента, формы.

Цель — библиотека, где:

- контексты React объявляются **один раз** на верхнем уровне (как в React-приложении), а все «мосты» живут в одном React-дереве;
- мост-компонент для любого React-компонента пишется в несколько строк, inputs/outputs мапятся автоматически;
- React-код получает Angular-сервисы, токены, signals, Observable и `resource()` через хуки;
- работает ng-content → `children`, Angular-шаблоны/компоненты внутри React, Reactive Forms (CVA) и Signal Forms (`FormValueControl`/`FormCheckboxControl`).

Решения, принятые с пользователем: **Angular CLI workspace + npm**, документация — **Storybook + MDX** (+ README, TSDoc), язык документации/кода — **English**, SSR+гидратация — **не реализуем, но учитываем в архитектуре** (ADR + ограничения в коде). Рабочая директория пуста (Node 24 установлен).

Минимальные версии: Angular ≥ 22 (zoneless, только signal-API: `input()`, `output()`, `model()`, `viewChild()`, `contentChildren()`, `inject()`, `host: {}` — никаких `@Input/@Output/@ViewChild/@HostBinding/@HostListener`), React ≥ 19, TypeScript strict.

> Имя пакета `ngx-react-interop` — рабочее; до первого publish проверить свободность на npm.

---

## Ключевая архитектура

### 1. Один React root + порталы (решает проблему контекстов)

```
Angular app (zoneless)
│  provideReactInterop(withReactProviders(Theme, QueryClient, ...))
│
├─ ReactRoot (1 шт., createRoot в скрытом контейнере, создаётся лениво)
│   <InteropErrorBoundary>
│     <ThemeProvider><QueryClientProvider>        ← composeProviders(root providers)
│       <ScopeOutlet scope=root>
│         createPortal(<Button/>,   <mui-button> host el)
│         createPortal(<List>                     ← родительский мост = scope для детей
│            <AngularNodes/>  + <ScopeOutlet scope=listHost>
│               createPortal(<ListItem/>, <mui-list-item> host el)   ← видит ListContext!
│         </List>, <mui-list> host el)
│         <NestedScope providers=[LocalizationProvider]> ... </NestedScope>
```

- Все мосты рендерятся порталами в **одно** React-дерево → контексты верхнего уровня объявляются один раз (DRY), React-события и контексты работают как в обычном React-приложении.
- **Scope** = реестр порталов + набор провайдеров. Корневой scope — на уровне environment injector; вложенные: компонент `<react-scope [providers]>` и `provideReactScope(...)` для route-level providers (lazy-роуты).
- **Каждый мост-хост сам является scope для своего контента**: вложенный мост (в `ng-content` или в шаблоне-слоте) находит родителя через DI (`inject(REACT_SCOPE)` по element-injector иерархии) и рендерится порталом _внутри_ React-поддерева родителя → контексты, которые выставляет сам React-компонент (MUI `List` → `ListItem`, `RadioGroup` → `Radio`, `Stepper` → `Step`), доходят до детей.
- Корень создаётся лениво (первая регистрация портала), через `DOCUMENT`, уничтожается по `DestroyRef` environment injector. Ошибки React 19 (`onCaughtError/onUncaughtError/onRecoverableError`) направляются в Angular `ErrorHandler`.

### 2. Мост-компонент (Angular → React)

```ts
@Component({
  selector: 'mui-button',
  template: '<ng-content />', // контент → children
  host: { style: 'display: contents' },
})
export class MuiButton {
  readonly variant = input<ButtonProps['variant']>();
  readonly disabled = input(false);
  readonly clicked = output<MouseEvent>(); // → onClicked (или переименование)
  protected readonly react = injectReactComponent(Button, {
    outputs: { clicked: 'onClick' },
  });
}
```

- `injectReactComponent(Component, options?)` — функция в injection context (композиция вместо наследования). Через `reflectComponentType` берёт объявленные inputs/outputs текущего компонента: input `foo` → prop `foo` (undefined не передаётся, чтобы работали React-дефолты), output `bar` → prop `onBar` → `output.emit(...)`. `model()` попадает в обе стороны. Переопределения: `outputs`, `exclude`, `props: () => ({...})` (computed-проекция для произвольного маппинга).
- Пропсы — `computed`-сигнал; React-узел подписан на него через тот же `useSignal` (dogfooding, DRY). Zoneless CD: emit из React → обработчик Angular → изменение сигналов → планировщик Angular.
- **Расширяемость (OCP):** на хосте живёт `ReactPropsAggregator` — директивы (`hostDirectives` или навешанные в шаблоне, например CVA) добавляют свои вклады в props, не трогая мост.
- `ref` React-компонента доступен как сигнал (`react.ref()`) для императивных API (focus и т.п.).
- Ad-hoc вариант без класса: `<react-component [component]="Chip" [props]="{ label: 'x', onDelete }" />` — реализован поверх того же `injectReactComponent`.
- Стили хоста: по умолчанию `display: contents`, документируется (влияние на layout, Shadow DOM encapsulation не поддерживается для Emotion).

### 3. Angular → React: DI, signals, RxJS, resource (entry point `ngx-react-interop/react`)

Каждый портал оборачивается в `InjectorContext` с **element injector хоста** → React видит провайдеры компонента/роута, а не только root.

| Хук                                                        | Назначение                                                                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useInjector()`                                            | текущий Angular `Injector`                                                                                                  |
| `useInject(token, opts?)`                                  | `inject()`-аналог: сервисы, `InjectionToken`, `{ optional }`                                                                |
| `useSignal(sig)`                                           | значение любого `Signal` (`useSyncExternalStore`: snapshot = `untracked(sig)`, подписка = `effect` с injector из контекста) |
| `useWritableSignal(sig)`                                   | `[value, set]` для `WritableSignal`/`model`                                                                                 |
| ~~`useComputed(fn, deps)`~~                                | отказались (ADR 0007): вычисления прямо в рендере из значений `useSignal`                                                   |
| `useObservable(obs$, { initialValue } \| { requireSync })` | семантика как у `toSignal`; ошибки → React error boundary; StrictMode-safe                                                  |
| `useResource(ref)`                                         | `{ value, status, error, isLoading, hasValue, reload }` для `resource`/`rxResource`/`httpResource`                          |

Общий примитив `subscribeToSignal(signal, cb, injector)` используется и мостом, и хуками.

### 4. Контент и «Angular внутри React»

- Общий примитив `useAngularView(...)` (создание/attach/detach Angular-view в DOM-узел React, `ApplicationRef.attachView`, destroy при unmount) — на нём построено всё ниже (DRY):
  - **`ng-content` → `children`**: `<ng-content>` рендерится в скрытую обёртку, React-компонент `<AngularNodes>` в `useLayoutEffect` переносит узлы в своё место и возвращает их при unmount.
  - **Именованные слоты и render props**: `<ng-template reactSlot="startIcon">`, `<ng-template reactSlot="renderOption" let-option let-props="props">` (`contentChildren(ReactSlot)`); слот-функция превращает `TemplateRef` в `ReactNode`, аргументы render-prop → контекст шаблона.
  - **`<AngularComponent component={Cmp} inputs={...} outputs={...} />`** для React-кода: `createComponent` + `setInput` + подписка на `OutputRef`, injector из `InjectorContext`.

### 5. Формы (entry point `ngx-react-interop/forms`)

- **Reactive/Template-driven Forms:** директива `ReactValueAccessor` (`NG_VALUE_ACCESSOR`) с конфигом через `provideReactValueAccessor({ valueProp, changeProp, extract, disabledProp, touchProp })`; подмешивает props через `ReactPropsAggregator`. Работает с `formControl`, `formControlName`, `ngModel`.
- **Signal Forms:** мост объявляет контракт `FormValueControl<T>` (`value = model<T>()`, `touched = model()`, `disabled/readonly/required/errors = input()`) или `FormCheckboxControl` (`checked = model<boolean>()`); хелперы `formValueControlProps(this, { extract })` / `formCheckboxControlProps(this)` строят props (value/onChange/onBlur/error/helperText) — без копипасты в каждом мосте. Entry point изолирует API Signal Forms (помечаем experimental, если таков статус в Angular 22).

### 6. Роутинг: Angular Router + React-роутеры одновременно

**Принцип: один владелец URL — Angular Router.** Только он слушает `popstate` и пишет в `history`; React-роутеры работают поверх адаптера «history/navigator», который читает состояние из Angular Router и делегирует навигацию в него. Итог: нет гонок двух слушателей истории, back/forward консистентны, Angular guards/resolvers срабатывают и на переходах, инициированных из React (отменённая guard-ом навигация не меняет React-роутер).

```
browser history ⇄ Angular Router (владелец)
                     │ NavigationEnd → signal location {pathname, search, hash, state}
                     ▼
        AngularLocationSource (core /router, framework-agnostic)
          ├─ hooks: useAngularLocation / useAngularNavigate / useRouteParams / useQueryParams / useRouteData
          ├─ /react-router    → <Router location navigator> (React Router v7, declarative mode)
          └─ /tanstack-router → createAngularHistory(): RouterHistory (TanStack Router v1)
        React → navigate/<Link> → router.navigateByUrl(url, { state, replaceUrl })
```

- **`ngx-react-interop/router`** (без зависимостей от React-роутеров): `AngularLocationSource` (location как сигнал + `navigate/replace/go/createHref`), хуки для React-кода, работающего _без_ React-роутера: `useAngularLocation()`, `useAngularNavigate()`, `useRouteParams()`, `useQueryParams()`, `useRouteData()` (берут ближайший `ActivatedRoute` из element injector хоста), React-компонент `<AngularLink to>` (`<a href>` + перехват клика, модификаторы Ctrl/Cmd/средняя кнопка не перехватываются) — подходит для MUI `component={AngularLink}` и `LinkComponent` в теме.
- **`ngx-react-interop/react-router`** (peer `react-router >=7`, optional): `withReactRouter({ basename? })` — провайдер для `withReactProviders`/`<react-scope>` → один `Router`-контекст на все мосты (вписывается в single root); внутри работают `<Routes>`, `useNavigate`, `useParams`, `useLocation`, `<Link>`, `state`. Поддерживается declarative mode; data mode (`createBrowserRouter`, loaders/actions) требует владения историей → бэклог, ограничение задокументировано.
- **`ngx-react-interop/tanstack-router`** (peer `@tanstack/react-router >=1`, optional): `createAngularHistory(): RouterHistory` для `createRouter({ routeTree, history, basepath })` + `<RouterProvider>` в провайдерах или внутри моста; type-safe маршруты TanStack сохраняются; `blocker`-API маппится на Angular guards/`canDeactivate` (что не маппится — в документации).
- **Распределение URL между роутерами (документируется как основной паттерн):** Angular владеет верхними сегментами; React-подприложение монтируется на wildcard-маршрут (`{ path: 'catalog', children: [{ path: '**', component: CatalogReactApp }] }`), `basename/basepath` вычисляется из `ActivatedRoute` автоматически (`basename: 'auto'`), переходы между зонами — обычные ссылки любого роутера.
- Каждый адаптер — отдельный entry point со своими тестами, stories и гайдом; никакого смешения в одном модуле (SRP, tree-shaking, optional peer deps).

### 7. SSR — задел, позже реализован (см. [`ssr-plan.md`](ssr-plan.md), ADR 0013)

- ADR `docs/adr/0004-ssr.md`: почему порталы не работают в `renderToString`, варианты будущего (per-host `renderToString` на сервере + `hydrateRoot`/миграция в единый root на клиенте).
- Требования к коду уже сейчас: никакого `window/document` на уровне модуля; DOM только через `DOCUMENT`; создание root — только в браузере (`afterNextRender`/`isPlatformBrowser`); на сервере мост рендерит пустой хост без ошибок (покрыть тестом с `PLATFORM_ID = 'server'`).

---

## Структура репозитория

```
angular-react-interop/
├─ angular.json · package.json · tsconfig.json · eslint.config.js · .prettierrc · .editorconfig
├─ .gitignore · README.md · CLAUDE.md · CONTRIBUTING.md · CHANGELOG.md · LICENSE
├─ .claude/skills/<skill>/SKILL.md
├─ .github/workflows/ci.yml, release.yml
├─ docs/adr/0001-single-root-portals.md, 0002-bridge-api.md, 0003-props-aggregation.md, 0004-ssr.md
└─ projects/
   ├─ ngx-react-interop/                 # библиотека (ng-packagr, APF)
   │  ├─ src/                            # core: provideReactInterop, scopes, injectReactComponent, <react-component>, ReactSlot
   │  │  └─ lib/{root,scope,bridge,content,internal}/  (*.ts + *.spec.ts рядом)
   │  ├─ react/                          # secondary entry: хуки, InjectorContext, <AngularComponent>, <AngularNodes>
   │  ├─ forms/                          # secondary entry: CVA + Signal Forms хелперы
   │  ├─ router/                         # secondary entry: AngularLocationSource, хуки Angular Router, <AngularLink>
   │  ├─ react-router/                   # secondary entry: адаптер React Router v7
   │  ├─ tanstack-router/                # secondary entry: адаптер TanStack Router v1
   │  └─ testing/                        # secondary entry: provideReactInteropTesting(), flushReact()
   └─ showcase/                          # Angular 22 zoneless app = хост Storybook + MUI-мосты-примеры
      ├─ .storybook/
      ├─ src/bridges/mui/                # Button, TextField, Checkbox, Autocomplete, List/ListItem, Dialog, ...
      └─ src/stories/ (*.stories.ts, *.mdx)
```

Нейминг — Angular style guide (v20+): файлы без суффиксов (`react-scope.ts`, класс `ReactScope`), standalone по умолчанию, `OnPush`, `host: {}`, `@if/@for`. React: только функциональные компоненты, Rules of Hooks, эффекты устойчивы к StrictMode.

`package.json` библиотеки: `peerDependencies` — `@angular/core|common >=22`, `@angular/forms >=22` (optional, нужен только `/forms`), `@angular/router >=22` (optional, `/router` и адаптеры), `react-router >=7` и `@tanstack/react-router >=1` (optional, каждый — только для своего entry point), `react >=19`, `react-dom >=19`, `rxjs`; **MUI не зависимость** (только devDependency showcase). `sideEffects: false`.

---

## Процесс разработки

- **TDD обязателен:** red → green → refactor; ни строки прод-кода без падающего теста. Каждая фаза начинается со списка тестов (ниже — по фазам).
- Пример в README и Storybook для роутинга использует реальный `provideRouter` в showcase-приложении (`ng serve showcase`) — проверяется и вручную с настоящим URL браузера.
- **Vitest** через `@angular/build:unit-test` (`ng test`), jsdom; React-хуки — `@testing-library/react` (`renderHook`, `act`), Angular — `TestBed` + `@testing-library/angular`. Небольшой integration-набор (MUI + Emotion, порталы, фокус) — Vitest browser mode (Playwright/Chromium). Порог покрытия библиотеки ≥ 90% lines/branches.
- **Принципы:** SOLID (SRP: registry / renderer / scope / bridge разделены; OCP: props aggregator; DIP: React-часть зависит от интерфейса `PortalStore`, а не от реализации), KISS (минимум публичного API), YAGNI (никаких MUI-обёрток в пакете, никаких фич «на будущее» кроме SSR-ограничений), DRY (общие примитивы `subscribeToSignal`, `useAngularView`, `composeProviders`).
- **Definition of Done фичи:** тесты зелёные → TSDoc на публичном API → MUI-story с показанным кодом, `play`-тестом и проверкой изменения args → строка в матрице сценариев → раздел MDX → запись в CHANGELOG (changesets).
- Качество: ESLint (angular-eslint + eslint-plugin-react-hooks + typescript-eslint strict), Prettier, `tsc --noEmit`, conventional commits.

---

## Фазы

### Фаза 0 — Bootstrap и спайки

1. `ng new angular-react-interop --no-create-application --package-manager npm`, `ng g library ngx-react-interop`, `ng g application showcase`; secondary entry points `react`, `forms`, `testing`.
2. Конфиги: tsconfig (`strict`, `jsx: react-jsx`), ESLint, Prettier, `.editorconfig`, npm scripts (`lint`, `typecheck`, `test`, `test:coverage`, `build`, `storybook`, `build-storybook`, `verify`).
3. `.gitignore`: `node_modules/`, `dist/`, `.angular/`, `coverage/`, `storybook-static/`, `*.tsbuildinfo`, `.DS_Store`, `.env*`, `.idea/`, `.vscode/*` (кроме `extensions.json`), `test-results/`, `.claude/settings.local.json`, `*.tgz`.
4. **Спайки (time-boxed, результат — ADR):** (a) `.tsx` в ng-packagr/ngtsc (fallback — `createElement` в `.ts` для внутренностей); (b) React + Vitest в `@angular/build:unit-test`; (c) Storybook 10 `@storybook/angular` в zoneless-режиме с React внутри (fallback — `@analogjs/storybook-angular` на Vite, что заодно даёт `@storybook/addon-vitest`).
5. Заготовки README.md, CLAUDE.md, скиллов (см. ниже), CI (lint → typecheck → test → build → build-storybook; матрица Angular 22 / latest × React 19 / latest).

### Фаза 1 — Runtime ядра

Тесты сначала: реестр добавляет/удаляет/уведомляет; `composeProviders` вкладывает провайдеры в правильном порядке; root создаётся лениво и один раз; уничтожается с environment injector; на сервере не создаётся; ошибки React попадают в `ErrorHandler`.

- `PortalRegistry` (framework-agnostic store), `composeProviders`, `ReactRootRenderer`, `ScopeOutlet`, `InteropErrorBoundary`.
- `provideReactInterop(...features)` + `withReactProviders(...)`, `withStrictMode()`; `reactProvider(Component, props | () => props)` — функция-фабрика выполняется в injection context и реактивна (напр. тема из сигнала → переключение dark mode).

### Фаза 2 — Мосты

Тесты: рендер в хост-элемент; inputs → props (обновление без ремаунта); outputs → `onX` и emit; переименование/exclude; undefined не передаётся; unmount при destroy; ref-сигнал; aggregator мёржит вклады; `<react-component>`.

- `injectReactComponent`, `ReactPropsAggregator`, `ReactComponentHost` (`<react-component>`).

### Фаза 3 — Хуки DI/реактивности (`/react`)

Тесты: `useInject` берёт провайдер компонента-хоста; `useSignal` ре-рендерит на изменение и отписывается (в т.ч. StrictMode); `useObservable` — initialValue/requireSync/ошибка/complete; `useResource` — все статусы и `reload`.

- `InjectorContext`, `subscribeToSignal`, все хуки из таблицы.

### Фаза 4 — Контент и Angular внутри React

Тесты: ng-content появляется как children и сохраняет Angular-реактивность; `reactSlot` по имени и как render-prop с аргументами; вложенный мост видит контекст родительского React-компонента; `<AngularComponent>` — inputs/outputs/destroy; узлы возвращаются/очищаются при unmount.

- `useAngularView`, `AngularNodes`, `ReactSlot`, `AngularComponent`, «хост как scope».

### Фаза 5 — Scopes

Тесты: `<react-scope>` добавляет контекст только своим потомкам; `provideReactScope` в route providers; вложенные scopes корректно комбинируются и удаляются.

### Фаза 6 — Формы (`/forms`)

Тесты: CVA — writeValue/onChange/onTouched/setDisabledState с `FormControl` и `ngModel`; Signal Forms — `[formField]` с мостом TextField и Checkbox, errors → `error/helperText`, touched по blur.

### Фаза 7 — Роутинг (`/router`, `/react-router`, `/tanstack-router`)

Тесты сначала (Angular `provideRouter` + `provideLocationMocks()` + `RouterTestingHarness`), отдельный spec-набор на каждый entry point:

- `/router`: location-сигнал обновляется на `NavigationEnd` (не на `NavigationStart`); `useAngularNavigate` → `navigateByUrl` с `state`/`replaceUrl`; guard отменил переход → React не видит изменений; `useRouteParams/useQueryParams/useRouteData` берут ближайший `ActivatedRoute`; `<AngularLink>` не перехватывает Ctrl/Cmd/middle-click и `target=_blank`.
- `/react-router`: `<Routes>` рендерит маршрут по URL Angular; `useNavigate`/`<Link>` идут через Angular Router (guards срабатывают); back/forward синхронны; `basename: 'auto'` из `ActivatedRoute`; несколько мостов делят один Router-контекст; переход в Angular-зону и обратно.
- `/tanstack-router`: `createAngularHistory` проходит контракт `RouterHistory` (push/replace/go/back/forward/subscribe/location/createHref/block); типизированные `Link`/`useNavigate` работают; `basepath`; blocker ↔ `canDeactivate`.
- Утилита для Storybook/тестов: `provideLocationMocks` + компонент «адресная строка» (текущий URL, back/forward), т.к. реальный URL iframe Storybook менять нельзя.

### Фаза 8 — `/testing`

`provideReactInteropTesting()` (синхронный рендер/`IS_REACT_ACT_ENVIRONMENT`), `flushReact()` — для тестов мостов у потребителей; используется и в наших тестах (dogfooding).

### Фаза 9 — Storybook и документация (ведётся инкрементально с фазы 1, финальная полировка здесь)

> Публичная документация перенесена в ng-doc: см. [ng-doc-plan.md](ng-doc-plan.md) и [ADR 0014](adr/0014-docs-engine-ng-doc.md). Storybook остаётся внутренним харнессом сценариев.

**Принцип: каждый поддерживаемый сценарий библиотеки = минимум одна рабочая story на базе `@mui/material` + показанный код.** Stories — Angular-stories (аудитория — Angular-разработчики). Матрица «сценарий → story» ведётся в `showcase/src/stories/scenarios.ts` и проверяется тестом (сценарий без story = красный тест), чтобы новые фичи не появлялись без примера.

| Сценарий библиотеки                                    | MUI-пример (story)                                                                                                       | Изменяемые args (Controls)                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| inputs → props, auto-mapping                           | `Button`                                                                                                                 | `variant`, `color`, `size`, `disabled`, текст |
| outputs → callbacks, переименование                    | `Button` (`clicked` → `onClick`), `Chip` (`onDelete`)                                                                    | — (лог событий в Actions)                     |
| `model()` / двусторонняя привязка                      | `Slider`, `Tabs`                                                                                                         | `value`, `min/max/step`                       |
| ad-hoc `<react-component>`                             | `Chip`, `Badge`                                                                                                          | весь объект `props`                           |
| ref / императивный API                                 | `TextField` + кнопка «focus»                                                                                             | —                                             |
| корневые контексты `withReactProviders`                | `ThemeProvider` + `CssBaseline`, переключение dark mode сигналом                                                         | `mode`, `primaryColor`                        |
| вложенный `<react-scope>`                              | секция с локальной темой поверх глобальной                                                                               | `scopeMode`                                   |
| route-level `provideReactScope`                        | мини-роутинг в story (lazy route с `LocalizationProvider`)                                                               | —                                             |
| ng-content → `children`                                | `Button`/`Card` с Angular-контентом и сигналом внутри                                                                    | текст контента, счётчик                       |
| именованные слоты `reactSlot`                          | `Button` `startIcon`/`endIcon`, `Card` header/actions                                                                    | показать/скрыть слот                          |
| render props → `ng-template`                           | `Autocomplete` `renderOption`, `DataGrid`-подобная `List` с шаблоном строки                                              | `options`, `multiple`                         |
| вложенные мосты и React-контекст родителя              | `List`/`ListItem`, `RadioGroup`/`Radio`, `Stepper`/`Step`                                                                | `activeStep`, `dense`                         |
| порталы MUI в body                                     | `Dialog`, `Menu`, `Tooltip` (контекст темы сохраняется)                                                                  | `open`, `title`                               |
| `useInject` (сервис, `InjectionToken`)                 | `Snackbar`, управляемый Angular-сервисом                                                                                 | текст сообщения                               |
| `useSignal` / `useWritableSignal`                      | счётчик: Angular-сигнал ↔ MUI `Button`/`Typography`                                                                      | начальное значение                            |
| `useObservable`                                        | `LinearProgress` от `interval()`/`BehaviorSubject`                                                                       | период                                        |
| `useResource` (`resource`/`rxResource`/`httpResource`) | `Skeleton` → `List` с загрузкой, ошибкой, `reload`                                                                       | задержка, «сымитировать ошибку»               |
| `<AngularComponent>` внутри React                      | Angular-компонент внутри MUI `Card`/`Popover`                                                                            | inputs Angular-компонента                     |
| Reactive Forms (CVA)                                   | `TextField`, `Select` с `FormControl`/`formControlName`, валидация                                                       | `disabled`, `required`                        |
| Template-driven (`ngModel`)                            | `TextField`                                                                                                              | значение                                      |
| Signal Forms `FormValueControl`                        | `TextField` + `[formField]`, errors → `helperText`                                                                       | правила валидации                             |
| Signal Forms `FormCheckboxControl`                     | `Checkbox`, `Switch`                                                                                                     | `checked`                                     |
| Angular Router из React (`/router`)                    | MUI `Tabs`/`Breadcrumbs`/`Button component={AngularLink}` навигируют по Angular-маршрутам; `useRouteParams` в MUI `Card` | `to`, параметр маршрута                       |
| guard отменяет React-навигацию                         | MUI `Dialog` «несохранённые изменения» через `canDeactivate`                                                             | `dirty`                                       |
| React Router v7 под Angular (`/react-router`)          | MUI `Drawer` + `List` с `<Link>`, React-подприложение на wildcard-маршруте, переходы Angular ↔ React, back/forward       | начальный URL, `basename`                     |
| TanStack Router под Angular (`/tanstack-router`)       | MUI `Tabs` + типизированные `Link`, search params → MUI `TextField`-фильтр                                               | начальный URL, search                         |
| обработка ошибок                                       | компонент, бросающий ошибку → `ErrorHandler`                                                                             | «бросить ошибку»                              |
| StrictMode                                             | любая story с `withStrictMode()` (глобальный toolbar-переключатель)                                                      | toggle                                        |

**Код в каждой story:** в Docs-вкладке показывается реальный исходник — Angular-мост (`.ts`), шаблон использования и `app.config.ts`-фрагмент (если сценарий требует провайдеров). Источник — сами файлы мостов/примеров (импорт `?raw` или `parameters.docs.source.code`, собираемый из тех же файлов), а не скопированный текст → код в доке не может разойтись с работающим (DRY). В MDX-гайдах — `<Canvas of={...} sourceState="shown" />` на соответствующие stories.

**Гарантия, что все stories рабочие:**

1. У каждой story есть `play`-функция (`storybook/test`: `expect`, `userEvent`, `within`), проверяющая сам сценарий (клик → output, ввод → значение формы, слот виден, контекст темы применён и т.п.).
2. **Проверка реактивности args:** для каждой story с Controls `play` меняет args через канал Storybook (`UPDATE_STORY_ARGS`) и проверяет, что DOM MUI-компонента обновился **без ремаунта** (тот же DOM-узел, сохранён фокус/состояние). Общий хелпер `expectArgsReactive(story, { arg: value }, assertion)` — DRY.
3. Автотест «все stories»: `@storybook/addon-vitest` (если выбран Vite-билдер в спайке 0c) или `@storybook/test-runner` (Playwright) прогоняет **все** stories + `play` в CI; падение при любой ошибке в консоли/`ErrorHandler`.
4. Smoke-тест: число stories ≥ числа сценариев из матрицы; у каждой story с `argTypes` есть проверка args-реактивности.

**MDX-гайды:** Introduction · Getting Started · Core Concepts (схема single root + порталы) · Bridging Components (конвенции inputs/outputs) · React Contexts & Scopes · Angular DI in React · Signals / RxJS / Resource hooks · Content Projection & Slots · Angular inside React · Forms (Reactive + Signal Forms) · **Routing** (отдельные страницы: _Overview — один владелец URL, распределение сегментов, guards_; _Angular Router hooks & `<AngularLink>` in React_; _React Router integration_; _TanStack Router integration_ — каждая с установкой, quick start, MUI-примером, ограничениями и FAQ) · Testing your bridges · Recipes (MUI theme, Emotion cache + CSP nonce через `CSP_NONCE`, TanStack Query, i18n, lazy React-компоненты через `@defer`) · Troubleshooting/FAQ (zoneless CD, события, StrictMode, Shadow DOM, `display: contents`) · Compatibility matrix · SSR status.

**API reference:** TSDoc на всём публичном API → TypeDoc, публикуется вместе со Storybook (GitHub Pages). **README.md:** что/зачем, установка, 5-минутный quick start с MUI, ключевые возможности, ссылки на Storybook, compatibility, contributing, license.

### Фаза 10 — Релиз

`ng build` (APF), проверки `publint` + `@arethetypeswrong/cli`, `npm pack` и установка tgz в свежий `ng new` zoneless-проект с MUI (smoke), changesets + GitHub Actions publish с npm provenance.

### Бэклог (post-MVP, вне плана)

SSR и prerender реализованы (ADR 0013, [`ssr-plan.md`](ssr-plan.md)); настоящая React-гидрация — фаза H того плана · React Router data mode (loaders/actions) и TanStack loaders поверх Angular resolvers · schematics `ng add ngx-react-interop` и `ng g ngx-react-interop:bridge` (генерация моста из React-компонента) · интеграция `resource` с React Suspense · DevTools-хелперы.

---

## CLAUDE.md (содержание)

Обзор и цель проекта · команды (`npm run verify` и др.) · карта архитектуры и entry points · правила Angular (signals-only API, `inject()`, без декораторов кроме `@Component/@Directive/@Injectable/@Pipe`, OnPush, zoneless, без `NgZone`) · правила React (function components, Rules of Hooks, StrictMode-safe) · TDD-цикл обязателен · SOLID/KISS/YAGNI/DRY с примерами для этого репо · SSR-ограничения кода · DoD · что не делать (MUI в зависимостях пакета, `window` на уровне модуля, публичный API без TSDoc/story).

## Скиллы (`.claude/skills/`)

- `tdd` — цикл red/green/refactor, где класть spec, как запускать один тест, шаблоны TestBed/renderHook.
- `create-bridge` — мост для React-компонента: тест → мост → story → MDX (на примере MUI).
- `add-react-hook` — новый хук в `/react`: тесты с StrictMode и отпиской, TSDoc.
- `write-docs` — конвенции stories/MDX/TSDoc: MUI-пример на каждый сценарий, код из реальных файлов, `play` + `expectArgsReactive`, регистрация в матрице сценариев, запуск `test-storybook`.
- `verify` — полный прогон quality gates (lint, typecheck, test:coverage, build, build-storybook, publint/attw).
- `release` — changeset, версия, CHANGELOG, `npm pack`-smoke, публикация.

---

## Verification

1. `npm run verify` = `lint` + `typecheck` + `test:coverage` (≥ 90%) + `build` + `build-storybook` — всё зелёное локально и в CI на матрице версий.
2. `npm run test-storybook` (в составе `verify` и CI): все stories из матрицы сценариев рендерятся, все `play`-тесты (включая изменение args/props без ремаунта) зелёные, консоль без ошибок. Дополнительно ручной проход в `npm run storybook`: Controls у каждой story реально меняют MUI-компонент, код во вкладке Docs совпадает с исходником моста.
3. `npm pack` → установка в чистый Angular 22 zoneless проект + `@mui/material` → quick start из README работает дословно.
4. Роутинг в `ng serve showcase` с настоящим URL: переходы Angular → React Router → TanStack-зона → обратно, back/forward, reload на глубоком URL React-подприложения, guard отменяет переход из React.
5. `publint` и `attw` без ошибок (включая optional peer deps: установка без `react-router`/`@tanstack/react-router` не ломает остальные entry points); рендер моста с `PLATFORM_ID = 'server'` не падает.
