# План: SSR и prerender в `ngx-react-interop`

> Статус: **реализовано: S0–S7 выполнены**, фаза H — бэклог ( ssr-app пока содержит маршруты `/`, `/prerendered`, `/client`). Решение записано в черновике ADR [0013](adr/0013-server-rendering.md) (_Proposed_). Заменяет раздел «SSR — только задел» из [`plan.md`](plan.md) и ADR [0004](adr/0004-ssr.md) (после реализации 0004 получает статус _Superseded by 0013_).
> Язык кода, TSDoc, ADR и сообщений коммитов — английский (как во всём репозитории). Этот документ — на русском, как `plan.md`.

---

## 0. Как пользоваться этим документом (прочитать целиком до начала работы)

1. **Фазы выполняются строго по порядку**: S0 → S1 → … → S7. Нельзя начинать фазу, пока не выполнены все пункты «Готово, когда» предыдущей.
2. **Фаза S0 — спайки.** У каждого спайка есть _критерий успеха_ и _заранее выбранный запасной вариант_. Если спайк провален, бери запасной вариант из этого документа, **не придумывай свой**. Если провален и запасной вариант (или его нет), **остановись и опиши результат пользователю**. Не продолжай «как-нибудь».
3. **TDD обязателен** (скилл `tdd`): сначала падающий тест из списка «Тесты сначала», потом минимальный код, потом рефакторинг. Тесты в каждой фазе перечислены явно; их можно дополнять, но нельзя пропускать.
4. Каждое утверждение в разделе 2 помечено: ✅ — проверено по исходникам/документации при подготовке плана, 🔬 — гипотеза, её проверяет конкретный спайк. Не полагайся на 🔬 до прохождения соответствующего спайка.
5. Перед завершением каждой фазы: `npm run verify` (скилл `verify`) зелёный. Начиная с S1 в `verify` входит и новый `test:ssr`.
6. **Ничего не коммить и не пушить, пока пользователь не попросит** (правило `CLAUDE.md`).
7. Имена (токенов, атрибутов, файлов, функций) в этом плане — **окончательные**. Не переименовывай: на них ссылаются тесты, документация и другие фазы.
8. Если что-то в коде отличается от описанного здесь (файл переехал, сигнатура изменилась), сначала найди новое место (`grep`), и только если смысл изменился — остановись и спроси.

---

## 1. Контекст и цели

### Что есть сейчас

- Один общий React root, мосты рендерятся порталами (`createPortal`) в свои хост-элементы (ADR 0001).
- На сервере (`PLATFORM_ID === 'server'`) `ReactRootRenderer.add()` — no-op, `afterNextRender` не вызывается, поэтому хост моста содержит только Angular-контент (если он есть), а разметки React нет. Это покрыто тестами `renders nothing on the server` в `inject-react-component.spec.tsx`, `react-scope.spec.tsx`, `react-root-renderer.spec.tsx`.
- На клиенте мост монтируется в `afterNextRender`: Angular-контент «паркуется» в `DocumentFragment` и переносится внутрь React (`AngularNodes`).

### Цели (что должно стать правдой после S7)

| #   | Цель                                                                                                                                                                                                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | При Angular SSR (`RenderMode.Server`) и при prerender (`RenderMode.Prerender`, `outputMode: 'static'`) в HTML, который отдаёт сервер, **есть разметка React-компонентов** мостов (MUI-кнопка видна как `<button class="MuiButton-root …">` с текстом из `ng-content`) — с выключенным JavaScript. |
| G2  | React-контексты на сервере работают как на клиенте: корневые провайдеры (`withReactProviders`), `<react-scope>`, `provideReactScope`, контекст родительского React-компонента для вложенных мостов (MUI `List` → `ListItem`).                                                                     |
| G3  | Клиент после загрузки **без визуального мигания** заменяет серверную разметку живой React-разметкой («takeover»). Ни в одном отрисованном кадре хост моста не бывает пустым или без React-разметки.                                                                                               |
| G4  | Angular-гидрация приложения (`provideClientHydration`, в т.ч. `withEventReplay`, `withIncrementalHydration`) работает без ошибок `NG05xx` в консоли.                                                                                                                                              |
| G5  | В браузерный бандл **не попадает** серверный код (`react-dom/static`, `react-dom/server`, `@angular/platform-server`).                                                                                                                                                                            |
| G6  | Для CSR-пользователей ничего не меняется (ноль новой конфигурации). Включение SSR-рендера React — один провайдер `provideReactInteropServer()` в `app.config.server.ts`.                                                                                                                          |
| G7  | Ошибка или таймаут React на сервере **никогда** не роняет ответ: страница отдаётся, проблемный мост остаётся с Angular-контентом (как сейчас), ошибка уходит в `ErrorHandler`.                                                                                                                    |
| G8  | Код сервера работает и в Node, и в edge-рантаймах (используются только Web Streams API).                                                                                                                                                                                                          |

### Не цели (явно вне объёма, записываются в ADR 0013 и в гайд как ограничения)

- **React-гидрация (`hydrateRoot`)** серверной разметки. Клиент пересоздаёт DOM React-частей (см. раздел 3, почему). Исследование — в фазе H (бэклог).
- Гидрация Angular-контента **внутри** мостов: Angular пересоздаёт поддерево хоста моста на клиенте (следствие `ngSkipHydration`, раздел 3).
- React Server Components, Server Functions, `useActionState` с `formState`.
- Стриминг React-частей отдельно от Angular (Angular SSR всё равно сериализует документ целиком).
- Метаданные документа из React 19 (`<title>`, `<meta>` внутри компонентов): на сервере выбрасываются с предупреждением; пользоваться Angular `Title`/`Meta`.
- Передача состояния React-библиотек (TanStack Query `dehydrate` и т.п.) — только рецепт в документации, не API.
- TanStack Router SSR (`router.load()` на сервере) и React Router data mode — ограничение в документации.
- Повтор (replay) кликов по React-разметке, сделанных до загрузки JS.

### Термины

- **SSR** — рендер на сервере на каждый запрос (`RenderMode.Server`).
- **Prerender / SSG** — тот же рендер на этапе `ng build` (`RenderMode.Prerender`, `outputMode: 'static'`). Для библиотеки это **тот же самый код** (`renderApplication` из `@angular/platform-server` в воркере сборки), отличий в реализации нет; отличия только в тестах.
- **Хост** — элемент Angular-компонента моста (`<mui-button>`), в который рендерится React.
- **Entry** — `PortalEntry` в `PortalRegistry` (то, что рендерит `ScopeOutlet`).
- **Mount** — функция, которую мост/scope/slot сейчас регистрирует в `afterNextRender` (паркует контент и добавляет entry в родительский scope).
- **Серверная разметка** — HTML, который React выдал на сервере и который вставлен в хосты.
- **Маркер** — элемент `<nri-ssr-portal data-nri-key="…">`, которым на сервере `ScopeOutlet` заменяет портал.
- **Сшивка (stitching)** — перенос фрагментов серверного HTML из маркеров в хосты и Angular-контента в места `children`.
- **Takeover** — замена серверной разметки клиентской React-разметкой на клиенте.

---

## 2. Факты, на которых построен дизайн

| #   | Факт                                                                                                                                                                                                                                                                                                                                                     | Статус       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| F1  | `createPortal` на сервере бросает: _"Portals are not currently supported by the server renderer…"_ (строка есть во всех `node_modules/react-dom/cjs/react-dom-server*.js`).                                                                                                                                                                              | ✅           |
| F2  | При `hydrateRoot` React не гидрирует содержимое порталов: ветка `HostPortal` в `beginWork` (`react-dom-client.development.js`) не переключает курсор гидрации на контейнер портала. Значит, «один root + порталы» нельзя гидрировать.                                                                                                                    | ✅ (по коду) |
| F3  | `prerender` из `react-dom/static` есть в сборках `node`, `edge`, `browser` (React 19.3.1, файлы `static.*.js`). Ждёт все Suspense-данные; принимает `signal` (по abort недогруженные границы рендерятся как fallback) и `onError`; возвращает `{ prelude: ReadableStream, postponed }`. `renderToString` Suspense-данные не ждёт.                        | ✅           |
| F4  | `@angular/platform-server`, `renderInternal`: `whenStable()` → `prepareForHydration` (аннотация `ngh`) → `appendServerContextInfo` → колбэки `BEFORE_APP_SERIALIZED` → `renderToString()`. Колбэки могут возвращать `Promise`, они ожидаются через `Promise.allSettled`; ошибки (синхронные и rejected) уходят в обработчик ошибок, рендер продолжается. | ✅           |
| F5  | При аннотации `ngSkipHydration` на хосте компонента проверяется через `hostElement.hasAttribute('ngSkipHydration')` — то есть атрибут, выставленный **в рантайме** до `whenStable`, учитывается.                                                                                                                                                         | ✅           |
| F6  | На клиенте хост компонента с `ngSkipHydration` очищается (`clearElementContents`) и рендерится заново, контент, спроецированный в него, тоже создаётся заново; ошибок гидрации нет.                                                                                                                                                                      | 🔬 S0-2      |
| F7  | На сервере `afterNextRender` не выполняется, `effect` — выполняется.                                                                                                                                                                                                                                                                                     | ✅           |
| F8  | При bootstrap/гидрации на клиенте первый `tick()` и колбэки `afterNextRender` выполняются в той же задаче (task), что и bootstrap; микрозадача, поставленная из `afterNextRender`, выполняется **до** первой отрисовки кадра.                                                                                                                            | 🔬 S0-4      |
| F9  | `useSignal`, `useObservable`, `ScopeOutlet` уже передают `getServerSnapshot` в `useSyncExternalStore` — на сервере не падают и не подписываются.                                                                                                                                                                                                         | ✅           |
| F10 | Клиентский кэш Emotion при создании переносит `style[data-emotion]` из `body` в `head`, поэтому серверные стили MUI переживают удаление серверной разметки.                                                                                                                                                                                              | 🔬 S0-5      |
| F11 | В Angular 22 `provideServerRendering`/`withRoutes`/`RenderMode` экспортируются из `@angular/ssr`, `BEFORE_APP_SERIALIZED` и `renderApplication` — из `@angular/platform-server`.                                                                                                                                                                         | 🔬 S0-1      |

---

> **Поправка по итогам S0-2:** DOM сервера Angular (domino) не имеет `Element.append/prepend`. Во всех серверных путях (сшивка 5.7, возврат контента, паркинг) вместо `append(...nodes)`/`prepend(...)`/`replaceWith(...)` использовать `appendChild`/`insertBefore`/`removeChild` (помощники в `server/src/lib/dom.ts`). Для `ssr-app` нужен `security.allowedHosts: ["localhost"]`.

> **Поправка по итогам S0-5:** кэш Emotion по умолчанию общий для всех запросов, поэтому стили компонентов попадают в HTML только у первого запроса. Рецепт MUI (S6) обязан создавать `createCache({ key: 'css' })` на каждый экземпляр приложения (`reactProvider(CacheProvider, …)` с фабрикой пропсов) и на сервере, и на клиенте; в E2E проверять не менее двух запросов подряд.

## 3. Выбранная архитектура

### 3.1 Сервер

```
Angular (platform-server) рендерит приложение
│
├─ конструктор моста (renderReactBridge):
│    host.setAttribute('ngSkipHydration', '')   ← до whenStable → Angular не аннотирует поддерево (F5)
│    host.setAttribute('data-nri-ssr', '')
│    afterHostRender(mount)  → на сервере: ReactServerRendering.queueMount(mount)   (вместо afterNextRender, F7)
├─ конструкторы <react-scope>, reactSlot: так же ставят mount в очередь (без атрибутов)
│
whenStable() → аннотация гидрации (поддеревья мостов пропущены) → BEFORE_APP_SERIALIZED:
   ReactServerRendering.render():
   1. выполнить mounts в порядке создания (тот же код, что на клиенте: паркинг контента,
      parentOf(host).add(entry)) → реестры заполнены ровно как на клиенте
   2. дерево = ServerRenderContext.Provider( createRootTree(...) ) — то же дерево, что у клиентского root
      ScopeOutlet в серверном режиме: entry с container → <nri-ssr-portal data-nri-key=K>{node}</nri-ssr-portal>
                                       (вместо createPortal, F1), каждая entry в <Suspense fallback={null}>
      AngularNodes в серверном режиме: <span data-nri-content data-nri-content-id=ID> + вложенный ScopeOutlet
   3. prerender(tree, { signal: timeout, onError }) → HTML-строка (F3)
   4. div.innerHTML = html  (во временном элементе серверного документа)
   5. сшивка: контент → в свои span; маркеры (с конца) → в свои хосты; остатки корня: style/link → <head>, прочее → выкинуть
   6. весь незабранный запаркованный контент → обратно в его хост (G7)
renderToString() → HTML ответа
```

### 3.2 Клиент

```
Angular гидрирует приложение. Хосты мостов с ngSkipHydration очищаются и рендерятся заново (F6),
Angular-контент внутри них создаётся заново.
afterNextRender(mount) → ReactMountScheduler.run(mount, host):
   если приложение отрендерено сервером (TransferState-ключ) и ещё не стабилизировалось впервые,
   или хост имеет data-nri-ssr  → mount ставится в пакет; пакет выполняется в ОДНОЙ микрозадаче внутри flushSync
   иначе                         → mount() сразу (как сейчас)
→ React коммитит синхронно до отрисовки кадра (F8) → нет кадра с пустым хостом (G3)
```

### 3.3 Почему так (и что отвергнуто)

| Вариант                                                                                                        | Решение    | Причина                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A.** Отдельный `hydrateRoot` на каждый «остров» (верхнеуровневый мост)                                       | отвергнут  | Ломает ADR 0001: провайдеры с состоянием (store, notistack, QueryClient в `useState`) дублируются на каждый остров, поведение SSR и CSR расходится. Вынесено в фазу H как исследование. |
| **B.** Гидрировать единый root                                                                                 | невозможен | F2: порталы не гидрируются, а DOM мостов разбросан по Angular-хостам, а не лежит в одном контейнере.                                                                                    |
| **C.** Сшивать до аннотации и сохранить Angular-гидрацию контента мостов                                       | невозможен | F4: публичного хука между `whenStable` и аннотацией нет; задержать стабильность через `PendingTasks` и узнать «Angular больше ничего не делает» нельзя без приватных API.               |
| **D.** Без `ngSkipHydration`, «расшивать» DOM на клиенте перед гидрацией                                       | отвергнут  | Между расшивкой и монтированием React виден «голый» контент (мигание), текстовые узлы нельзя спрятать без обёрток, а обёртки ломают пути гидрации.                                      |
| **E (выбран).** Серверный рендер в `BEFORE_APP_SERIALIZED` + `ngSkipHydration` на хостах + синхронный takeover | **выбран** | Использует только публичные API Angular и React; одна и та же логика реестров/scopes на сервере и клиенте (DRY); деградирует к текущему поведению при любой ошибке.                     |

**Цена варианта E (документируется):** Angular-контент внутри мостов на клиенте создаётся заново (а не гидрируется); `withEventReplay` не повторяет события внутри мостов; если обернуть мостом всю страницу (например, `<mui-container>` вокруг `router-outlet`), гидрация Angular фактически выключается для всей страницы. Рекомендация в гайде: держать мосты «листьями», раскладку делать Angular-элементами.

---

## 4. Публичный API

### 4.1 Новый entry point `ngx-react-interop/server`

```ts
/** Options of {@link provideReactInteropServer}. */
export interface ReactInteropServerOptions {
  /**
   * Maximum time, in milliseconds, React may spend rendering on the server (waiting for Suspense
   * data included). Boundaries still pending then render their fallback. Default: 5000.
   */
  readonly timeout?: number;
}

/**
 * Renders bridged React components into the server HTML (SSR and prerendering). Add it to the
 * server application config only; the browser needs no configuration.
 */
export function provideReactInteropServer(
  options?: ReactInteropServerOptions,
): EnvironmentProviders;
```

Пример (он же идёт в TSDoc, README и гайд):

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

Больше публичного API нет (KISS/YAGNI). Клиентская часть включается автоматически.

### 4.2 Пакет

`projects/ngx-react-interop/package.json`:

- `exports`: добавить `"./server": "./server/src/public-api.ts"`.
- `peerDependencies`: добавить `"@angular/platform-server": ">=22.0.0"`; в `peerDependenciesMeta` — `{ "optional": true }`.
- `react-dom` уже peer — `react-dom/static` берётся оттуда.

### 4.3 Внутренние (`ɵ`) экспорты

Нужны, потому что `/server` — отдельный entry point и импортирует ядро по имени пакета (как остальные entry points). Матрица сценариев их игнорирует (фильтр `ɵ` уже есть в `scenario-matrix.stories.ts`).

| Экспорт                           | Откуда                                            | Что это                                                                                                                             |
| --------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `ɵREACT_SERVER_RENDERING`         | core `src/lib/root/tokens.ts`                     | `InjectionToken<ɵReactServerRendering>`; без значения по умолчанию (не предоставлен = серверный рендер выключен).                   |
| `ɵReactServerRendering` (type)    | core `src/lib/root/tokens.ts`                     | интерфейс `{ queueMount(mount: () => void): void; parked(host: Element, parking: DocumentFragment): void; flushMounts(): void }`    |
| `ɵREACT_ROOT_HOST`                | core `src/lib/root/tokens.ts`                     | `InjectionToken<PortalHost>`, `providedIn: 'root'`, `factory: () => inject(ReactRootRenderer)`.                                     |
| `ɵcreateRootTree`                 | core `src/lib/root/create-root-tree.ts`           | `(injector: EnvironmentInjector, registry: PortalRegistry<PortalEntry>) => ReactNode` (вынесено из `ReactRootRenderer.createTree`). |
| `ɵSERVER_RENDERED_KEY`            | core `src/lib/root/tokens.ts`                     | `makeStateKey<boolean>('ngx-react-interop:ssr')`.                                                                                   |
| `ɵSSR_HOST_ATTRIBUTE`             | core `src/lib/root/tokens.ts`                     | `'data-nri-ssr'`.                                                                                                                   |
| `ɵPortalRegistry`, `ɵPortalEntry` | `/react` (уже есть)                               | —                                                                                                                                   |
| `ɵServerRenderContext`            | `/react` `react/src/lib/server-render-context.ts` | React-контекст, `null` на клиенте (см. 5.1).                                                                                        |

---

## 5. Изменения в коде — подробно, по файлам

> Фрагменты кода ниже — **эскизы для ориентира**, а не готовый код. Пиши тест первым, потом код; итоговый код обязан пройти lint/format и иметь TSDoc у всего публичного.

### 5.1 `/react`: серверный контекст и `ScopeOutlet` (фаза S2/S3)

**Новый файл** `projects/ngx-react-interop/react/src/lib/server-render-context.ts`:

```ts
/** State of one server render pass (ADR 0013). `null` in the browser. @internal */
export interface ServerRenderState {
  /** Marker key → element the entry renders into (the bridge or scope host). */
  readonly containers: Map<string, Element>;
  /** Content id → parked Angular content of a bridge (the `children` position). */
  readonly contents: Map<string, DocumentFragment>;
  /** View id → container element holding the nodes of an Angular view created during the render. */
  readonly views: Map<string, Element>;
  /** Runs the mounts queued while creating Angular views during the render. */
  readonly flushMounts: () => void;
  /** The server document. */
  readonly document: Document;
}
export const ServerRenderContext = createContext<ServerRenderState | null>(null);
```

Экспорт: в `react/src/public-api.ts` — `export { ServerRenderContext as ɵServerRenderContext, type ServerRenderState as ɵServerRenderState } from './lib/server-render-context';`

**`PortalEntry`** (`react/src/lib/scope-outlet.tsx`) получает необязательное поле:

```ts
export interface PortalEntry {
  readonly key: string;
  readonly node: ReactNode;
  /** Element the node renders into (a portal in the browser). Omitted: rendered in place. */
  readonly container?: Element;
}
```

**`ScopeOutlet`**: `createPortal` переезжает сюда из мостов (сейчас мосты и `ReactScope` сами передают `createPortal(node, host)` в `node`).

```tsx
export function ScopeOutlet({ registry }: { registry: PortalRegistry<PortalEntry> }) {
  const entries = useSyncExternalStore(
    registry.subscribe,
    registry.getSnapshot,
    registry.getSnapshot,
  );
  const server = use(ServerRenderContext);
  return entries.map((entry) =>
    server ? (
      <Suspense key={entry.key} fallback={null}>
        {serverNode(entry, server)}
      </Suspense>
    ) : (
      <EntryErrorBoundary key={entry.key}>
        {entry.container ? createPortal(entry.node, entry.container) : entry.node}
      </EntryErrorBoundary>
    ),
  );
}

function serverNode(entry: PortalEntry, server: ServerRenderState): ReactNode {
  if (!entry.container) return entry.node;
  server.containers.set(entry.key, entry.container);
  return createElement('nri-ssr-portal', { 'data-nri-key': entry.key }, entry.node);
}
```

Правила:

- `createElement('nri-ssr-portal', …)` вместо JSX, чтобы не объявлять кастомный элемент в `JSX.IntrinsicElements`.
- Запись в `Map` во время рендера допустима **только** в серверной ветке (сервер рендерит компонент один раз за проход, `Map.set` идемпотентна). Это единственное разрешённое побочное действие в рендере — записать в ADR 0013 и в `CLAUDE.md`.
- `<Suspense fallback={null}>` на сервере: ошибка в одной entry → fallback (пусто) + `onError`, а не падение всего `prerender` (на сервере error boundary не работают).
- Клиентский вывод **не меняется** ни на байт: все существующие тесты должны пройти без правок.

### 5.2 Ядро: `afterHostRender` и планировщик монтирования

**Новый файл** `projects/ngx-react-interop/src/lib/internal/after-host-render.ts`:

```ts
/**
 * Runs `mount` once the host is rendered: in the browser after the next Angular render (through
 * the takeover scheduler), on the server in the server render pass (when `provideReactInteropServer`
 * is used), otherwise never. Call in an injection context.
 * @internal every bridge, scope and slot mounts through this function, never `afterNextRender`.
 */
export function afterHostRender(mount: () => void, host?: Element): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    inject(REACT_SERVER_RENDERING, { optional: true })?.queueMount(mount);
    return;
  }
  const scheduler = inject(ReactMountScheduler);
  afterNextRender(() => scheduler.run(mount, host));
}
```

**Новый файл** `projects/ngx-react-interop/src/lib/root/react-mount-scheduler.ts`:

```ts
/**
 * Commits React mounts synchronously while the client takes over server-rendered markup, so no
 * frame is painted between Angular clearing a bridge host and React filling it (ADR 0013).
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class ReactMountScheduler {
  private readonly errorHandler = inject(ErrorHandler);
  private takeover = inject(TransferState).get(SERVER_RENDERED_KEY, false);
  private queue: (() => void)[] = [];

  constructor() {
    if (this.takeover) {
      void inject(ApplicationRef)
        .whenStable()
        .then(() => (this.takeover = false));
    }
  }

  run(mount: () => void, host?: Element): void {
    if (!this.takeover && !host?.hasAttribute(SSR_HOST_ATTRIBUTE)) {
      mount();
      return;
    }
    this.queue.push(mount);
    if (this.queue.length === 1) {
      queueMicrotask(() => {
        const batch = this.queue;
        this.queue = [];
        flushSync(() => batch.forEach((m) => this.safely(m)));
      });
    }
  }

  private safely(mount: () => void): void {
    try {
      mount();
    } catch (error) {
      this.errorHandler.handleError(error);
    }
  }
}
```

Пояснения для исполнителя:

- Почему микрозадача, а не `flushSync` прямо в `afterNextRender`: так все мосты одного рендера коммитятся **одним** синхронным рендером React (а не N), и при этом микрозадача гарантированно выполняется до отрисовки кадра (F8, проверяется в S0-4).
- Почему `host.hasAttribute('data-nri-ssr')`: при incremental hydration (`@defer (hydrate on …)`) блок гидрируется позже, когда окно takeover уже закрыто, но хост всё равно очищен Angular — ему тоже нужен синхронный коммит.
- `flushSync` импортируется из `react-dom` в ядре (ядро уже зависит от `react-dom`).

**Где заменить `afterNextRender` на `afterHostRender`** (больше нигде в библиотеке `afterNextRender` для монтирования не используется):

1. `src/lib/bridge/render-react-bridge.ts` — `afterHostRender(mount, host)`.
2. `src/lib/scope/react-scope.ts` — `afterHostRender(mount, host)`.
3. `src/lib/bridge/react-slot.ts` — `afterHostRender(mount)` без хоста (в конструкторе якорь слота ещё не вставлен в DOM, проверять нечего); на сервере слот должен успеть добавить prop до `prerender`, поэтому тоже через очередь.

Добавить ESLint-правило (`eslint.config.js`, только для `projects/ngx-react-interop/**`, кроме `after-host-render.ts`): `no-restricted-imports` для имени `afterNextRender` из `@angular/core` с сообщением `"Mount through afterHostRender() (ADR 0013)."`. `useAngularView` и тесты — исключение, если им это нужно (сейчас не нужно).

### 5.3 Ядро: `renderReactBridge` (`src/lib/bridge/render-react-bridge.ts`)

Изменения:

1. Entry больше не содержит `createPortal`: `{ key, node, container: host }`.
2. Если `PLATFORM_ID` — сервер **и** `REACT_SERVER_RENDERING` предоставлен, в конструкторе (синхронно, до `whenStable`):
   ```ts
   host.setAttribute('ngSkipHydration', '');
   host.setAttribute(SSR_HOST_ATTRIBUTE, '');
   ```
   Без `provideReactInteropServer` на сервере атрибуты **не ставятся** — поведение как сейчас (тест «renders nothing on the server» остаётся зелёным).
3. В `mount` после `parkContent(...)`, если контент запаркован и мы на сервере: `server.parked(host, content.parking)` — сервер должен знать про каждый запаркованный фрагмент, чтобы вернуть его в хост при ошибке (G7).
4. `ParkedContent` не меняется.

### 5.4 Ядро: `AngularNodes` (`src/lib/bridge/angular-nodes.tsx`)

Все хуки вызываются безусловно (Rules of Hooks). Добавить:

```tsx
const server = use(ServerRenderContext);
const id = useId();
if (server) server.contents.set(id, parked.parking);
// …в возвращаемый <span> добавить: data-nri-content-id={server ? id : undefined}
```

На клиенте атрибут `undefined` не выводится — DOM не меняется.

### 5.5 Ядро: `ReactScope`, `ReactEnvironmentScope`, `injectParentScope`, root

- `ReactScope`: entry `{ key, node, container: host }` вместо `createPortal(node, host)`; `afterHostRender`. **Атрибуты `ngSkipHydration`/`data-nri-ssr` на хост scope не ставить**: его Angular-контент гидрируется как обычно; DOM, который рендерят сами провайдеры scope, на сервере выбрасывается (см. сшивку, шаг 4).
- `injectParentScope()` (`src/lib/scope/portal-host.ts`) и `ReactEnvironmentScope.parent`: вместо `inject(ReactRootRenderer)` — `inject(REACT_ROOT_HOST)`. `/server` переопределяет `REACT_ROOT_HOST` своим `ReactServerRoot` (DIP: ядро не знает о сервере).
- `ReactRootRenderer`: `createTree()` выносится в `src/lib/root/create-root-tree.ts` → `createRootTree(injector, registry)` (тот же код: `InjectorContext` → `ProvidersOutlet` с корневыми провайдерами → `StrictMode`, если включён). `ReactRootRenderer` вызывает его. Поведение не меняется.
- `ReactRootRenderer.add()` на сервере по-прежнему no-op (он используется, только когда `/server` не подключён).

### 5.6 `useAngularView` на сервере (фаза S5)

`AngularTemplate`, `AngularComponent`, слоты `reactSlot` используют `useAngularView`, который создаёт Angular-view в `useLayoutEffect` — на сервере это не выполняется, и view пустой. В S5:

```tsx
const server = use(ServerRenderContext);
const id = useId();
if (server && !server.views.has(id)) {
  const element = server.document.createElement('span'); // элемент серверного документа
  const unregister = scopes.register(element, registry); // scope для мостов внутри view (ADR 0008)
  const mounted = create();
  appRef.attachView(mounted.view);
  element.append(...mounted.nodes);
  mounted.view.detectChanges(); // проекция контента вложенных мостов
  server.flushMounts(); // вложенные мосты добавляют entry в `registry`
  server.views.set(id, element);
  // unregister не вызываем: view живёт до уничтожения приложения
}
// …в <span data-nri-view> добавить data-nri-view-id={server ? id : undefined}
```

Ограничение (в документацию): Angular-view, созданные во время серверного рендера React, рендерятся с синхронно доступным состоянием; ресурсы/HTTP, запущенные внутри них, не дожидаются (стабильность приложения уже наступила).

### 5.7 Новый entry point `/server`

Структура:

```
projects/ngx-react-interop/server/
  src/public-api.ts
  src/lib/provide-react-interop-server.ts     provideReactInteropServer, ReactInteropServerOptions
  src/lib/react-server-root.ts                ReactServerRoot (PortalHost корня на сервере, рендер дерева в HTML)
  src/lib/react-server-rendering.ts           ReactServerRendering (реализует ɵReactServerRendering, оркестрация)
  src/lib/stitch-server-markup.ts             чистая DOM-функция сшивки
  src/lib/read-stream.ts                      ReadableStream<Uint8Array> → string
  src/lib/*.spec.ts(x)
```

**`provideReactInteropServer(options)`**:

```ts
return makeEnvironmentProviders([
  { provide: REACT_SERVER_OPTIONS, useValue: { timeout: 5000, ...options } },
  ReactServerRoot,
  ReactServerRendering,
  { provide: ɵREACT_ROOT_HOST, useExisting: ReactServerRoot },
  { provide: ɵREACT_SERVER_RENDERING, useExisting: ReactServerRendering },
  {
    provide: BEFORE_APP_SERIALIZED,
    multi: true,
    useFactory: () => {
      const rendering = inject(ReactServerRendering);
      return () => rendering.render();
    },
  },
]);
```

**`ReactServerRoot`** (`@Injectable()`):

- поле `registry = new ɵPortalRegistry<ɵPortalEntry>()`;
- `add(entry)` → `registry.add(entry)` (никакого `createRoot`);
- `async renderToHtml(state: ServerRenderState, timeout: number, onError: (e: unknown) => void): Promise<string>`:
  ```ts
  const controller = new AbortController();
  const timer = setTimeout(
    () =>
      controller.abort(new Error(`ngx-react-interop: server render timed out after ${timeout} ms`)),
    timeout,
  );
  try {
    const tree = createElement(
      ɵServerRenderContext,
      { value: state },
      ɵcreateRootTree(this.injector, this.registry),
    );
    const { prelude } = await prerender(tree, { signal: controller.signal, onError });
    return await readStream(prelude);
  } finally {
    clearTimeout(timer);
  }
  ```
- `prerender` импортировать **только** так: `import { prerender } from 'react-dom/static';` (условия экспорта сами выберут `node`/`edge`-сборку, G8). Не использовать `prerenderToNodeStream` и Node-API (`Buffer`, `stream`).

**`readStream`**:

```ts
export async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return html + decoder.decode();
    html += decoder.decode(value, { stream: true });
  }
}
```

**`ReactServerRendering`** (`@Injectable()`), реализует `ɵReactServerRendering`:

- Все зависимости (`TransferState`, `ErrorHandler`, `DOCUMENT`, `ReactServerRoot`, опции) — поля класса через `inject()`; внутри методов `inject()` не вызывать (это не injection context).
- `queueMount(mount)`: при первом вызове — `this.transferState.set(ɵSERVER_RENDERED_KEY, true)` **сразу** (не в `render()`!): сериализатор TransferState сам работает в `BEFORE_APP_SERIALIZED` и может выполниться раньше нашего колбэка. Затем `mounts.push(mount)`.
- `parked(host, parking)`: `parkedList.push({ host, parking })`.
- `flushMounts()`: выполнить и очистить текущую очередь, каждый mount в `try/catch` → `ErrorHandler`.
- `async render(): Promise<void>` — алгоритм (тесты в S3 проверяют каждый пункт):
  1. Если очередь пуста и ни одного mount не было — `return` (страница без мостов не тратит время).
  2. `flushMounts()`.
  3. `state = { containers: new Map(), contents: new Map(), views: new Map(), flushMounts: () => this.flushMounts(), document }`.
  4. `html = await root.renderToHtml(state, timeout, report)`; при исключении: `report(error)`, перейти к шагу 7.
  5. `const scratch = document.createElement('div'); scratch.innerHTML = html;`
  6. `stitchServerMarkup(scratch, state, document)`.
  7. **Возврат незабранного контента:** для каждого `{ host, parking }` из `parkedList`, если `parking.childNodes.length > 0` — `host.append(...parking.childNodes)`. (Так мост, упавший или не отрендеренный React, показывает Angular-контент, как сейчас.)
  8. Метод никогда не бросает (весь код в `try/catch` → `ErrorHandler`).
  - `report` = `(e) => errorHandler.handleError(e)`.

**`stitchServerMarkup(scratch, state, document)`** — чистая функция, порядок шагов **обязателен**:

1. **Контент:** для каждого `span[data-nri-content-id]` в `scratch`: `span.prepend(...state.contents.get(id).childNodes)` (как `AngularNodes` на клиенте делает `prepend`). Теперь хосты вложенных мостов (они внутри Angular-контента) лежат внутри `scratch`.
2. **View:** для каждого `span[data-nri-view-id]`: `span.prepend(...state.views.get(id).childNodes)`.
3. **Маркеры в обратном порядке документа** (`[...scratch.querySelectorAll('nri-ssr-portal')].reverse()`), для каждого маркера `M` с ключом `k` и `container = state.containers.get(k)`:
   - если `container.hasAttribute('data-nri-ssr')` (хост моста) — `container.append(...M.childNodes)`; `M.remove()`;
   - иначе (хост `<react-scope>`) — оставить детей `M` на месте (вложенные маркеры к этому моменту уже обработаны и пусты/удалены) и `M.replaceWith(...M.childNodes)` — остаток уйдёт в шаг 4.
   - Обратный порядок гарантирует, что вложенный мост обработан раньше родителя, а его хост к этому моменту уже лежит внутри разметки родителя (шаг 1).
4. **Остатки корня** (всё, что осталось прямыми или вложенными узлами `scratch`, кроме уже перенесённого): `style` и `link` (`rel` = `stylesheet`, `preload`, `modulepreload`, `preconnect`) перенести в `document.head`, пропуская дубликаты (тот же `href`, или тот же `data-emotion` и тот же `textContent`); `title`, `meta` — выбросить и (в dev-режиме, `ngDevMode`) `console.warn('ngx-react-interop: <title>/<meta> rendered by React is ignored on the server; use Angular Title/Meta.')`; всё остальное — выбросить.
5. После функции в `scratch` не должно остаться ни одного `nri-ssr-portal` (assert в тестах).

Inline-стили Emotion (`<style data-emotion>` рядом с элементами) лежат внутри маркеров мостов и переезжают в хосты вместе с разметкой — это нормально (F10).

---

## 6. Тестовая инфраструктура

### 6.1 Три уровня тестов

| Уровень                       | Где                                                     | Чем                                                                                                                                                                               | Что проверяет                                                                            |
| ----------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Unit (основной раннер, jsdom) | `projects/ngx-react-interop/**/*.spec.ts(x)`            | `TestBed` с `{ provide: PLATFORM_ID, useValue: 'server' }` + `provideReactInteropServer()`, ручной вызов `TestBed.inject(ReactServerRendering).render()`; DOM jsdom вместо domino | вся логика: очередь, атрибуты, дерево, сшивка, ошибки, таймаут; входит в покрытие ≥ 90 % |
| Интеграция Angular SSR        | `projects/ngx-react-interop/server/**/*.server.spec.ts` | `renderApplication` из `@angular/platform-server` (настоящий domino, настоящий `BEFORE_APP_SERIALIZED`)                                                                           | порядок с аннотацией, `ngh`/`ngskiphydration` в HTML, TransferState-скрипт               |
| E2E                           | `projects/ssr-app/e2e/*.e2e.ts`                         | собранное приложение `ssr-app`, Node-сервер, Playwright Chromium                                                                                                                  | G1–G5 на настоящем браузере: без JS, takeover без мигания, prerender-файлы, бандл        |

Тестовые React-компоненты в библиотеке — **простые React-компоненты** (без MUI: MUI не зависимость библиотеки). MUI используется только в `ssr-app` и showcase.

### 6.2 Помощник для unit-тестов

`projects/ngx-react-interop/test/server.ts`:

```ts
/** Creates `component` as on the server with server rendering on, runs the render pass and returns the host. */
export async function renderOnServer<T>(
  component: Type<T>,
  providers: Provider[] = [],
): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' },
      provideReactInteropServer(),
      ...providers,
    ],
  });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  await TestBed.inject(ReactServerRendering).render();
  return fixture;
}
```

(`ReactServerRendering` не входит в public API `/server`: тесты импортируют класс по относительному пути `../server/src/lib/react-server-rendering`.)

---

## 7. Фазы

### Фаза S0 — Спайки (time-box: 2–3 дня суммарно)

Спайки делаются в отдельной ветке/папке `scratchpad`; их код **не попадает** в библиотеку как есть. Результат каждого спайка — абзац в черновике ADR `docs/adr/0013-server-rendering.md` («Spike results»).

**S0-1. Пакеты и API Angular SSR (F11).**

1. `npm i -D @angular/platform-server@<та же версия, что @angular/core> @angular/ssr@<та же> express @types/express` (версию взять из `node_modules/@angular/core/package.json`).
2. Открыть `node_modules/@angular/platform-server/index.d.ts` и `node_modules/@angular/ssr/index.d.ts`, найти: `BEFORE_APP_SERIALIZED`, `renderApplication`, `provideServerRendering`, `withRoutes`, `RenderMode`, `ServerRoute`, `getPrerenderParams`.
3. Открыть исходник `renderInternal` (в `node_modules/@angular/platform-server/fesm2022/*.mjs`) и подтвердить порядок F4 для **установленной** версии.
   - Успех: всё найдено, порядок как в F4.
   - Провал (порядок другой: колбэки до аннотации) → это **лучше** для нас, но меняет дизайн; **остановиться и сообщить пользователю**.

**S0-2. Поведение `ngSkipHydration`, выставленного в рантайме (F5, F6).**

1. Сгенерировать временное SSR-приложение: `npx ng new spike-ssr --ssr --zoneless --defaults --skip-git --skip-tests` в scratchpad.
2. Компонент `<app-host>` с `template: '<ng-content />'`, в конструкторе на сервере `inject(ElementRef).nativeElement.setAttribute('ngSkipHydration', '')` и `innerHTML`-подобная «серверная разметка», добавленная в `BEFORE_APP_SERIALIZED`. Внутри — спроецированный текст с сигналом и вложенный `<app-host>`.
3. `provideClientHydration(withEventReplay(), withIncrementalHydration())`; собрать, запустить, открыть в Chromium с DevTools.
   - Успех: в HTML ответа у хоста есть `ngskiphydration`; в консоли нет `NG05xx`; после загрузки хост очищен от серверной разметки и содержит заново созданный контент; сигнал обновляет контент.
   - Провал А (хост **не** очищается, серверная разметка остаётся рядом с новым контентом) → запасной вариант: сервер оборачивает вставленную разметку комментариями `<!--nri-ssr-->…<!--/nri-ssr-->`, а `mount` на клиенте удаляет всё между ними перед монтированием. Добавить это в S3/S4 и в ADR.
   - Провал Б (ошибки `NG05xx`) → **остановиться и сообщить пользователю** с текстом ошибок.

**S0-3. Раннер тестов.**

1. В основном раннере (`ng test ngx-react-interop`) написать временный spec: `import { prerender } from 'react-dom/static'` → отрендерить `<div>hi</div>` → `readStream` → `expect(html).toBe('<div>hi</div>')`.
   - Провал (нет `ReadableStream`/`TextDecoder`/`MessageChannel` в jsdom-окружении) → запасной вариант: в `projects/ngx-react-interop/test/setup.ts` добавить полифилы из `node:stream/web` и `node:util` (присвоить в `globalThis` только если отсутствуют).
2. Временный spec с `renderApplication` (`@angular/platform-server`) в основном раннере.
   - Если падает с «There can be only one platform…» → попробовать `destroyPlatform()` в `beforeEach`/`afterEach` этого файла.
   - Если и так не работает → запасной вариант: отдельный раннер `projects/ngx-react-interop/vitest.server.config.mts` на `@analogjs/vite-plugin-angular` (уже в devDependencies), `environment: 'node'`, `include: ['projects/ngx-react-interop/**/*.server.spec.ts']`, npm-скрипт `test:server`, добавить в `test` и `verify`. Эти файлы исключить из основного раннера (`exclude` в `angular.json` → `test.options`). Покрытие считается основным раннером — поэтому вся логика `/server` должна быть покрыта unit-тестами уровня 1.
3. Временный spec «round-trip»: серверный HTML → `document.body.innerHTML` → `bootstrapApplication(..., { providers: [provideClientHydration()] })` в jsdom.
   - Если конфликтует с TestBed-платформой и `destroyPlatform()` не помогает → round-trip проверяется **только** в E2E (S7); записать в ADR.

**S0-4. Синхронность takeover (F8).** На приложении из S0-2:

1. Клиентский `afterNextRender` в хосте → `queueMicrotask` → `flushSync` с монтированием React-кнопки.
2. Скрипт в `<head>` (до бандла) запускает цикл `requestAnimationFrame` и в каждом кадре записывает, есть ли в каждом `[data-nri-ssr]` хосте элемент `button`.
3. 20 перезагрузок в Playwright (с CPU throttling ×4 через CDP `Emulation.setCPUThrottlingRate`).
   - Успех: ни в одном кадре хост без `button`.
   - Провал → **остановиться и сообщить пользователю** (вариант «принять мигание на один кадр» требует его решения).

**S0-5. MUI + Emotion (F10).** В приложении S0-2 отрендерить MUI `Button` и `CssBaseline` через `prerender`, вставить разметку, на клиенте сделать takeover.

- Успех: нет FOUC (скриншоты до и после takeover в Playwright совпадают по пикселям в области кнопки, допускается разница ≤ 1 %); `style[data-emotion]` после загрузки лежат в `head`.
- Провал → в рецепт MUI (S6) добавить обязательный `CacheProvider` с `createCache({ key: 'css' })` на клиенте и сервере, повторить. Если и так FOUC — сообщить пользователю.

**S0-6. Изоляция бандла (G5) и dev-сервер.** В приложении S0-2:

1. `ng build`; `grep -r "Portals are not currently supported by the server renderer" dist/*/browser` → должно быть **пусто**; в `dist/*/server` — найдено.
2. `ng serve` (SSR в dev через Vite) открывает страницу без ошибок о CJS/ESM `react-dom/static`.
   - Провал 2 → в `angular.json` `ssr-app` добавить `"externalDependencies": ["react-dom"]` (или `prebundle.exclude`) и повторить; если не помогло — сообщить пользователю (dev-SSR — не блокер для prod).

**Готово, когда:** все спайки успешны или выбран описанный запасной вариант; черновик ADR 0013 содержит результаты; временный код удалён.

---

### Фаза S1 — Инфраструктура (1–2 дня)

**Шаги:**

1. `package.json` (корень): devDependencies `@angular/platform-server`, `@angular/ssr`, `express`, `@types/express` (из S0-1).
2. Библиотека: `exports["./server"]`, peer `@angular/platform-server` (optional) — раздел 4.2.
3. `projects/ngx-react-interop/server/src/public-api.ts` с заглушкой `provideReactInteropServer` (возвращает `makeEnvironmentProviders([])`) — только чтобы появился entry point. TSDoc сразу.
4. `test/entry-points.spec.ts`: добавить `'./server': () => import('ngx-react-interop/server')` (тест сначала — он упадёт, пока нет entry point).
5. `typedoc.json` → `entryPoints` += `projects/ngx-react-interop/server/src/public-api.ts`.
6. Пути `tsconfig.json` (`ngx-react-interop/*`) уже покрывают новый entry point — проверить, ничего не менять.
7. **Приложение `ssr-app`** (отдельное, чтобы не трогать `showcase:build`, на который ссылается Storybook через `browserTarget`):
   - `npx ng generate application ssr-app --ssr --prefix=app --style=css --routing --skip-tests`.
   - Проверить в `angular.json`: `"outputMode": "server"`, `"server": "projects/ssr-app/src/main.server.ts"`, `"ssr": { "entry": "projects/ssr-app/src/server.ts" }`.
   - Мосты MUI **не копировать**: импортировать из `projects/showcase/src/bridges/mui/*` относительными путями (DRY). Если компилятор не видит файлы — добавить их в `include` `projects/ssr-app/tsconfig.app.json`.
   - Тексты в `ssr-app` — английские литералы (правило локализации касается только `showcase/src/examples`). Записать это в `CLAUDE.md`.
   - Добавить `projects/ssr-app/tsconfig.app.json` в `references` корневого `tsconfig.json` (для `npm run typecheck`).
8. Страницы `ssr-app` (все используют один и тот же компонент `SsrDemo`, чтобы проверки были одинаковыми):
   | Путь            | RenderMode                                                        | Содержимое                                                                                                                                                                                                                                                             |
   | --------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `/`             | `Server`                                                          | `SsrDemo`: `mui-button` с `ng-content` и сигналом-счётчиком; `mui-list` + `mui-list-item` (контекст родителя); `<react-scope>` с тёмной темой; `reactSlot="startIcon"`; `mui-text-field` + `formControl` + `reactValueAccessor`; MUI `Button component={AngularLink}`. |
   | `/prerendered`  | `Prerender`                                                       | `SsrDemo`                                                                                                                                                                                                                                                              |
   | `/products/:id` | `Prerender` + `getPrerenderParams` → `[{ id: '1' }, { id: '2' }]` | `SsrDemo` + `useRouteParams` в React-компоненте, выводит id                                                                                                                                                                                                            |
   | `/client`       | `Client`                                                          | `SsrDemo` (проверка, что CSR-путь не изменился)                                                                                                                                                                                                                        |
   | `/deferred`     | `Server`                                                          | `@defer (hydrate on interaction) { <mui-button>…</mui-button> }`                                                                                                                                                                                                       |
   | `/broken`       | `Server`                                                          | мост, React-компонент которого бросает при рендере, и рядом нормальный мост                                                                                                                                                                                            |
   | `/slow`         | `Server`                                                          | React-компонент с `use(promise)`, промис резолвится через 60 с (проверка таймаута)                                                                                                                                                                                     |
9. `app.config.ts` `ssr-app`: `provideClientHydration(withEventReplay(), withIncrementalHydration())`, `provideRouter(routes)`, `provideReactInterop(withReactProviders(reactProvider(ThemeProvider, { theme }), reactProvider(CssBaseline)))`. `app.config.server.ts`: как в 4.1 (пока с заглушкой).
10. npm-скрипты: `"build:ssr-app": "ng build ssr-app"`, `"test:ssr": "npm run build:ssr-app && vitest run --config projects/ssr-app/vitest.e2e.config.mts"`; `verify` += `&& npm run test:ssr` в конец.
11. `projects/ssr-app/vitest.e2e.config.mts`: `environment: 'node'`, `include: ['projects/ssr-app/e2e/**/*.e2e.ts']`, `globalSetup: 'projects/ssr-app/e2e/server.ts'` — запускает `node dist/ssr-app/server/server.mjs` с `PORT=4400`, ждёт ответа `GET /` (до 30 с), останавливает процесс в teardown.
12. Первый E2E-тест (зелёный уже сейчас): `GET /client` отдаёт 200. Второй (красный до S3): `GET /` содержит `MuiButton-root`. Пометить второй `it.todo` до S3 — **не `skip`**.
13. CI (`.github/workflows/ci.yml`): в `compat`-матрицу добавить `@angular/platform-server@${{ matrix.angular }}` и `@angular/ssr@${{ matrix.angular }}`. Job `verify` уже ставит Chromium.
14. Скилл `verify`: строка `test:ssr` в таблицу.

**Готово, когда:** `npm run verify` зелёный; `ng serve ssr-app` открывает все страницы (React появляется после загрузки, как сейчас).

---

### Фаза S2 — Рефакторинг ядра без изменения поведения (1–2 дня)

Цель: подготовить точки расширения. **Ни один существующий тест не меняется**, кроме мест, где тест напрямую собирает `createPortal` в entry (таких сейчас нет — проверить `grep -rn createPortal projects/ngx-react-interop`).

**Тесты сначала:**

- `scope-outlet.spec.tsx` (новый): entry с `container` рендерится порталом в `container`; entry без `container` — на месте; ошибка в одной entry не ломает соседнюю (как раньше).
- `after-host-render.spec.ts` (новый): в браузере mount вызывается после рендера; на сервере без токена — никогда; на сервере с фейковым `REACT_SERVER_RENDERING` — попадает в `queueMount`.
- `react-mount-scheduler.spec.ts` (новый): без TransferState-ключа и без атрибута — mount вызывается синхронно; с ключом — откладывается в микрозадачу и выполняется одним пакетом; после `whenStable` — снова синхронно; хост с `data-nri-ssr` — всегда пакетом; исключение в одном mount → `ErrorHandler`, остальные выполняются.
- `create-root-tree.spec.tsx` (новый): порядок провайдеров и StrictMode как у `ReactRootRenderer` (можно перенести существующие проверки).

**Шаги:** 5.1 (только `PortalEntry.container` и перенос `createPortal` в `ScopeOutlet`, без серверной ветки), 5.2 (полностью), 5.5 (`REACT_ROOT_HOST`, `createRootTree`), ESLint-правило из 5.2.

**Готово, когда:** `npm run verify` зелёный; покрытие ≥ 90 %; `git diff` в существующих spec-файлах пуст.

---

### Фаза S3 — Серверный рендер мостов (3–5 дней)

**Тесты сначала** (уровень 1, через `renderOnServer`; каждый пункт — отдельный `it`):

Атрибуты и очередь:

1. С `provideReactInteropServer()` хост моста получает `ngskiphydration` и `data-nri-ssr`; хост `<react-scope>` — **нет**.
2. Без `provideReactInteropServer()` на сервере: атрибутов нет, React-разметки нет, Angular-контент в хосте (существующее поведение).
3. Страница без мостов: `render()` не вызывает `prerender` (шпион на `ReactServerRoot.renderToHtml`) и не пишет TransferState.
4. При первом мосте TransferState содержит `ɵSERVER_RENDERED_KEY === true` до вызова `render()`.

Разметка:

5. Мост простого React-компонента `({ label }) => <button>{label}</button>` с `input label`: хост содержит `<button>…</button>` со значением input.
6. `ng-content` → `children`: Angular-текст и элемент оказываются внутри `<button>` (внутри `span[data-nri-content]`), **те же узлы**, что Angular создал (проверить ссылочное равенство с узлом, полученным до `render()`).
7. Outputs на сервере не вызываются; проп-колбэк присутствует (React рендерит без ошибок).
8. `undefined`-inputs не попадают в props (React-дефолт в HTML).
9. Корневой провайдер (`withReactProviders` с контекстом, значение которого выводит компонент) — значение в HTML. Фабрика пропсов провайдера с `inject()` работает.
10. `<react-scope [providers]>` переопределяет контекст только для своих мостов.
11. `provideReactScope` в environment injector (через `createEnvironmentInjector` в тесте) — контекст применяется.
12. Вложенный мост в `ng-content` родительского моста видит React-контекст, который выставляет родительский **React-компонент** (аналог `List` → `ListItem`), и его разметка оказывается внутри разметки родителя на своём месте.
13. Три уровня вложенности мостов — все на своих местах, ни одного `nri-ssr-portal` в итоговом DOM.
14. `<react-component [component] [props]>` рендерится на сервере.
15. `contributeReactProps` и `ReactValueAccessor` (`formControl` со значением) — значение в HTML (`value="…"`).
16. `reactSlot` (ReactNode-слот): проп выставлен, место слота — `span[data-nri-view]` (пустой до S5 — проверить, что не падает).
17. `useSignal`, `useInject`, `useObservable(..., { requireSync: true })`, `useObservable(..., { initialValue })`, `useResource` (уже загруженный ресурс) дают значения в HTML.
18. `withStrictMode()` не ломает серверный рендер.

Стили:

19. `<style>` и `<link rel="stylesheet">`, отрендеренные корневым провайдером, переносятся в `document.head`; повторный одинаковый `<style data-emotion="x">` не дублируется.
20. Inline `<style>` внутри React-компонента моста остаётся в хосте.
21. `<title>`/`<meta>` из React выброшены, в dev — `console.warn` (шпион).
22. Прочий DOM провайдеров (например, `<div id="toaster">` от корневого провайдера) в итоговый документ не попадает.

Ошибки и таймаут:

23. Компонент бросает при рендере → `ErrorHandler.handleError` вызван с этой ошибкой; хост содержит исходный Angular-контент; соседний мост отрендерен.
24. Ошибка вне entry (корневой провайдер бросает) → `prerender` отклонён → `ErrorHandler`; **все** хосты содержат свой Angular-контент; `render()` не бросает.
25. Компонент с `use(new Promise(() => {}))` и `timeout: 50` → `render()` завершается за < 1 с, хост пустой (fallback `null`) либо с Angular-контентом (зафиксировать фактическое поведение в тесте и в документации), `ErrorHandler` получил ошибку таймаута.
26. `use(promise)`, который резолвится через 10 мс, → данные в HTML (prerender ждёт Suspense).
27. Исключение в одном mount (например, `reactSlot` вне моста) → `ErrorHandler`, остальные мосты отрендерены.

Сшивка (`stitch-server-markup.spec.ts`, чистый DOM без Angular):

28. Каждый шаг 1–5 из 5.7 отдельным тестом на заготовленном HTML.
29. Маркер, чей ключ отсутствует в `containers`, — удаляется без исключения, `console.warn` в dev.

Интеграция (уровень 2, `*.server.spec.ts`, `renderApplication`):

30. Итоговая HTML-строка содержит React-разметку, `ngskiphydration` на хосте моста, `<script id="ng-state">` с ключом `ngx-react-interop:ssr`, и не содержит `nri-ssr-portal`.
31. В HTML-аннотации `ngh` нет ссылок внутрь поддерева моста (проверка: у элементов внутри хоста моста нет атрибута `ngh`).

**Шаги:** 5.1 (серверная ветка), 5.3, 5.4, 5.7 целиком. Затем заменить `it.todo` из S1 на настоящий E2E-тест «`GET /` содержит `MuiButton-root`».

**Готово, когда:** все тесты выше зелёные; `curl -s localhost:4400/ | grep MuiButton-root` находит разметку; `npm run verify` зелёный.

---

### Фаза S4 — Клиентский takeover (2–3 дня)

**Тесты сначала:**

Unit (jsdom, `TestBed`, без настоящей гидрации):

1. `TransferState` с ключом: после `fixture.detectChanges()` и **одной** микрозадачи (`await Promise.resolve()`), без `flush()`/`setTimeout`, React-разметка уже в хосте (доказательство синхронного коммита).
2. Без ключа: то же место ещё пустое (React-коммит асинхронный, как раньше) — тест фиксирует, что поведение CSR не изменилось.
3. Хост с `data-nri-ssr` (создан в шаблоне со статическим атрибутом) после окна takeover — снова синхронно.
4. Десять мостов в одном рендере → ровно **один** вызов `flushSync` (шпион через `vi.mock('react-dom', …)` с `importOriginal`).
5. Вложенные мосты (родитель + `ng-content` с ребёнком) в режиме takeover появляются в одном синхронном коммите.

Round-trip (если S0-3 п.3 успешен; иначе эти сценарии только в E2E):

6. HTML из `renderApplication` → jsdom → `bootstrapApplication` с `provideClientHydration()`: нет вызовов `console.error`/`console.warn` с `NG05`; в каждом хосте ровно одна копия контента; обновление сигнала меняет текст внутри React-кнопки; клик по кнопке вызывает output.
7. То же без `provideClientHydration()` (Angular пересоздаёт всё приложение): результат тот же, ошибок нет.

E2E (`projects/ssr-app/e2e/takeover.e2e.ts`):

8. Для `/` и `/prerendered`: консоль без ошибок и без `NG05`; после загрузки в DOM нет `nri-ssr-portal`; у каждого `[data-nri-ssr]` хоста ровно один корневой React-элемент; счётчик в `ng-content` кликается и обновляется.
9. **Без мигания:** init-скрипт (`page.addInitScript`) с циклом `requestAnimationFrame` записывает для каждого кадра, у всех ли `[data-nri-ssr]` хостов есть `.MuiButton-root`/`.MuiList-root` (по типу моста). 10 загрузок, CPU throttling ×4 → ни одного «плохого» кадра.
10. `/deferred`: до взаимодействия серверная разметка видна и консоль чистая; после клика блок гидрирован, мост работает, «плохих» кадров нет.
11. `/client`: поведение как сейчас (React появляется после загрузки), ошибок нет.

**Шаги:** подключить `ReactMountScheduler` (написан в S2) — проверить, что TransferState-ключ из S3 реально читается на клиенте. Если S0-2 выбрал запасной вариант А — реализовать удаление диапазона `<!--nri-ssr-->…<!--/nri-ssr-->` в `mount` (тест сначала).

**Готово, когда:** все тесты зелёные; `npm run verify` зелёный.

---

### Фаза S5 — Angular внутри React на сервере (2–3 дня)

**Тесты сначала:**

1. `reactSlot="startIcon"` с Angular-шаблоном: в HTML иконка внутри `<button>` на месте слота.
2. Render-prop слот (`reactSlotParams`): для каждого вызова свой view с правильным `$implicit` (например, `renderOption` списка из трёх элементов — три разных текста).
3. `<AngularTemplate>` и `<AngularComponent inputs>` внутри React-компонента моста — Angular-разметка в HTML, input применён.
4. Мост внутри шаблона слота (вложенный в view) — его React-разметка на месте и видит React-контекст родителя.
5. Повторный серверный рендер того же компонента в Suspense-ретрае не создаёт второй view (`views.has(id)`).
6. Ошибка в конструкторе Angular-компонента внутри `AngularComponent` → `ErrorHandler`, соседние мосты отрендерены.
7. E2E `/`: иконка слота видна без JS.

**Шаги:** 5.6, шаг 2 сшивки (уже написан в S3 — включить тест).

**Готово, когда:** тесты зелёные, `npm run verify` зелёный.

---

### Фаза S6 — Экосистема: роутинг, формы, MUI (2 дня)

**Тесты сначала:**

1. `/router`: `useAngularLocation`, `useRouteParams`, `useQueryParams`, `useRouteData` на сервере дают значения текущего URL (`renderApplication` с `url: '/products/2?tab=a'`).
2. `<AngularLink to>` на сервере рендерит `<a href>` с учётом `APP_BASE_HREF`.
3. `/react-router`: `withReactRouter()` + `<Routes>` на сервере рендерят маршрут по URL Angular.
4. `/tanstack-router`: `createAngularHistory()` на сервере не бросает (`document.defaultView` может отсутствовать — тест с `defaultView = null`); документировать, что `RouterProvider` без `router.load()` на сервере рендерит pending-состояние.
5. `/forms`: Signal Forms мост с `[formField]` — значение и ошибка (`helperText`) в HTML.

**Документация-рецепты** (в гайд SSR, раздел «Recipes», En/Ru):

- MUI + Emotion: кэш на запрос — `reactProvider(CacheProvider, () => ({ value: createCache({ key: 'css', nonce: inject(CSP_NONCE, { optional: true }) ?? undefined }) }))` в `withReactProviders` (фабрика выполняется в injection context каждого запроса, поэтому кэш не утекает между запросами). Результаты S0-5.
- TanStack Query: `dehydrate` на сервере в `TransferState`, `HydrationBoundary` на клиенте — как пример, не API.
- `useObservable` на сервере: возвращает `initialValue`/синхронное значение; асинхронные источники на сервере не ждутся — используйте `resource`/`httpResource` + `useResource`.

**Готово, когда:** тесты зелёные, рецепты написаны, `npm run verify` зелёный.

---

### Фаза S7 — Prerender, E2E, документация, story (2–3 дня)

**E2E (`projects/ssr-app/e2e/`):**

1. `no-js.e2e.ts`: контекст Playwright `javaScriptEnabled: false`; для `/`, `/prerendered`, `/products/1`, `/products/2`: видна MUI-кнопка с текстом из `ng-content`, тёмная тема `<react-scope>` применена (вычисленный `background-color` кнопки в scope отличается от кнопки вне его), элемент списка внутри `ul.MuiList-root`, ссылка `AngularLink` имеет правильный `href`.
2. `prerender.e2e.ts`: файлы `dist/ssr-app/browser/prerendered/index.html`, `dist/ssr-app/browser/products/1/index.html`, `…/2/index.html` существуют и содержат `MuiButton-root`, нужный id продукта, `ngskiphydration`, `ngx-react-interop:ssr`, и не содержат `nri-ssr-portal`.
3. `errors.e2e.ts`: `/broken` отвечает 200, нормальный мост отрендерен, у сломанного — Angular-контент; `/slow` отвечает менее чем за `timeout` + 2 с.
4. `bundle.e2e.ts`: ни один файл в `dist/ssr-app/browser` не содержит строки `Portals are not currently supported by the server renderer` (G5).
5. Добавить фикстуры для story: при `UPDATE_SSR_FIXTURES=1` тест пишет `innerHTML` элемента `main` страницы `/prerendered` (без JS) в `projects/showcase/src/stories/ssr/fixtures/prerendered.html`; без переменной — сравнивает и падает с сообщением `"SSR fixture is outdated: run UPDATE_SSR_FIXTURES=1 npm run test:ssr"`.

**Story (выполнение DoD из `CLAUDE.md`):**

- `projects/showcase/src/stories/ssr/server-output.stories.ts`, title `SSR/Server output`:
  - показывает фикстуру в `<iframe sandbox [srcdoc]>` (без скриптов — ровно то, что видит пользователь без JS); `srcdoc` через `DomSanitizer.bypassSecurityTrustHtml` (фикстура — артефакт нашей же сборки);
  - arg `page` (select: `prerendered`, `product-1`) с control; фикстура на каждый вариант;
  - code panel: реальные `projects/ssr-app/src/app/app.config.server.ts` и `app.routes.server.ts` через `?raw` и `sourceCode()` из `src/stories/source.ts`;
  - `play`: внутри `iframe.contentDocument` есть `.MuiButton-root` с ожидаемым текстом; `updateArgs(ctx, { page: 'product-1' })` → тот же DOM-узел `iframe` (без ремаунта), текст продукта изменился;
  - тексты через `t()`, ключи в обоих языках в `src/i18n/messages.ts`; русский вариант — story с `globals: { locale: 'ru' }` и тегом `!dev`.
- `scenarios.ts`: сценарий `'Server-side rendering and prerendering'`, `api: ['provideReactInteropServer']`, `stories: ['ssr-server-output--prerendered']` (id проверить по URL Storybook).
- `scenario-matrix.stories.ts`: добавить `import * as server from 'ngx-react-interop/server'` в список модулей. Если Storybook-сборка падает из-за `@angular/platform-server`/`react-dom/static` в браузере → запасной вариант: импортировать `public-api.ts` `/server` как `?raw` и брать имена экспортов регулярным выражением `/export\s*\{([^}]+)\}/g` и `/export function (\w+)/g`, исключая `ɵ`.

**Документация:**

1. `docs/adr/0013-server-rendering.md` (Status: Accepted): контекст, факты F1–F11 с результатами спайков, решение (раздел 3), отвергнутые варианты (3.3), последствия и ограничения, правило «побочные действия в рендере только в серверной ветке».
2. `docs/adr/0004-ssr.md`: Status → `Superseded by [0013](0013-server-rendering.md)`; `docs/adr/README.md` — строки 0004 и 0013.
3. MDX-гайд `projects/showcase/src/stories/guides/server-rendering.mdx` (`<En>` и `<Ru>`): установка (`ng add @angular/ssr`, `provideReactInteropServer`), как это работает (схема 3.1/3.2), prerender и `getPrerenderParams`, рекомендации (`provideClientHydration`, мосты-«листья»), ограничения (раздел «Не цели» + S5 + таймаут), рецепты (S6), FAQ, `<Canvas of={…} sourceState="shown" />` на story.
4. `compatibility.mdx`: раздел «SSR status» переписать (теперь поддерживается) со ссылкой на гайд; `troubleshooting.mdx`: вопросы «Почему Angular-контент внутри моста пересоздаётся на клиенте?», «Почему мой `<title>` из React пропал?», «Сервер долго отвечает» (таймаут, Suspense).
5. `README.md`: раздел «SSR & prerendering» — пример 4.1.
6. `CHANGELOG.md` → _Unreleased_ → _Added_: `ngx-react-interop/server`: `provideReactInteropServer()` renders bridged React components into SSR and prerendered HTML; the browser takes over without a flash.
7. `CLAUDE.md`: раздел «SSR-safety» заменить на «SSR (ADR 0013)»:
   - SSR реализован в `/server`; серверный код (`react-dom/static`, `@angular/platform-server`) — только там;
   - монтирование только через `afterHostRender()` (ESLint это проверяет);
   - побочные действия во время рендера React — только в ветке `use(ɵServerRenderContext) !== null`;
   - нет `window`/`document` на уровне модуля, DOM через `inject(DOCUMENT)`;
   - новые мосты проверять на странице `ssr-app` (если мост новой формы);
   - в раскладку команд добавить `npm run test:ssr`, в Layout — `projects/ssr-app/`.
8. Скиллы: `create-bridge` — шаг «проверь мост в `ssr-app`, если у него новый тип контента/слотов»; `tdd` — помощник `renderOnServer` и конвенция `*.server.spec.ts`; `write-docs` — регенерация SSR-фикстур; `release` — в smoke-тесте добавить вариант `ng new smoke --ssr` с `provideReactInteropServer()` и проверку HTML через `curl`.
9. `docs/plan.md`: в бэклоге строку «SSR + гидратация» заменить ссылкой на этот документ и фазу H.

**Готово, когда:** выполнен «Итоговый чек-лист» (раздел 9).

---

### Фаза H — Исследование настоящей React-гидрации (бэклог, не планируется к выполнению сейчас)

Цель — сохранить серверный DOM React (без пересоздания) и Angular-гидрацию контента мостов. Входные идеи:

- Острова `hydrateRoot` на верхнеуровневые мосты с последующим переносом в общий root (теряет выгоду гидрации при переносе) или без переноса (нарушает ADR 0001 — нужен явный opt-in, например `withHydratedIslands()`, и документированное правило «провайдеры с состоянием не поддерживаются»).
- Предложение в Angular: публичный хук «после стабильности, до аннотации гидрации», который позволил бы сшивать до аннотации (вариант C).

Критерий входа в фазу: запрос пользователя + отдельный ADR.

---

## 8. Риски

| Риск                                                                                            | Вероятность | Влияние | Митигация                                                                                                                                               |
| ----------------------------------------------------------------------------------------------- | ----------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F6 не подтвердится (Angular не чистит хост `ngSkipHydration`)                                   | средняя     | среднее | S0-2, запасной вариант А (комментарии-границы)                                                                                                          |
| F8 не подтвердится (кадр отрисовывается до `afterNextRender`)                                   | низкая      | высокое | S0-4; остановка и решение пользователя                                                                                                                  |
| Будущая версия Angular изменит порядок `renderInternal`                                         | низкая      | высокое | Интеграционный тест 30–31 (S3) в CI-матрице `angular: latest`                                                                                           |
| Утечка данных между запросами через состояние уровня модуля                                     | низкая      | высокое | Правило: в `/server` нет изменяемого состояния уровня модуля, только поля инжектируемых классов; счётчики ключей (`nextKey`) не содержат данных запроса |
| Рост времени ответа из-за ожидания Suspense                                                     | средняя     | среднее | `timeout` (по умолчанию 5000 мс), тест 25, раздел в гайде                                                                                               |
| Пользователь оборачивает всю страницу в мост и теряет Angular-гидрацию                          | средняя     | среднее | Предупреждение в гайде и FAQ                                                                                                                            |
| `react-dom/static` попадает в браузерный бандл (ошибочный импорт `/server` из клиентского кода) | низкая      | среднее | E2E `bundle.e2e.ts`, `/server` нигде не импортируется ядром (ESLint `no-restricted-imports` для `ngx-react-interop/server` вне `server/`)               |
| `@analogjs`-раннер (запасной вариант S0-3) расходится с основным                                | средняя     | низкое  | Вся логика покрыта уровнем 1; уровень 2 — только порядок/формат HTML                                                                                    |

---

## 9. Итоговый чек-лист (Definition of Done всей работы)

- [x] Все тесты фаз S2–S7 существуют и зелёные; покрытие библиотеки ≥ 90 % (включая `/server`).
- [x] `npm run verify` зелёный, включая `test:ssr`.
- [x] Ни одного существующего теста, проверяющего CSR, не пришлось ослабить.
- [x] `ngx-react-interop/server` в `exports`, `typedoc.json`, `entry-points.spec.ts`; `publint` и `attw` без ошибок; `@angular/platform-server` — optional peer.
- [x] Браузерный бандл `ssr-app` не содержит серверного кода React.
- [x] TSDoc у `provideReactInteropServer` и `ReactInteropServerOptions` с примером; у всех `ɵ`-экспортов — `@internal`.
- [x] Story `SSR/Server output` с кодом, `play`, проверкой args без ремаунта, русским вариантом; сценарий в `scenarios.ts`; матрица зелёная.
- [x] MDX-гайд (En/Ru), обновлённые Compatibility/Troubleshooting, README.
- [x] ADR 0013 Accepted, ADR 0004 Superseded, таблица ADR обновлена.
- [x] `CHANGELOG.md` (_Unreleased_), `CLAUDE.md`, скиллы обновлены.
- [x] Ручная проверка: `ng serve ssr-app` — все страницы из таблицы S1 работают; с выключенным JS в Chrome DevTools страница `/` показывает MUI-разметку.
- [x] Ничего не закоммичено без просьбы пользователя.

---

## 10. Сводка изменяемых и новых файлов

| Файл                                                                                                                                          | Фаза  | Что                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------------------------------- |
| `package.json`                                                                                                                                | S1    | devDeps, скрипты `build:ssr-app`, `test:ssr`, `verify`          |
| `projects/ngx-react-interop/package.json`                                                                                                     | S1    | `exports["./server"]`, optional peer `@angular/platform-server` |
| `typedoc.json`, `tsconfig.json`, `angular.json`, `eslint.config.js`                                                                           | S1/S2 | новый entry point, `ssr-app`, ESLint-правила                    |
| `.github/workflows/ci.yml`                                                                                                                    | S1    | матрица                                                         |
| `projects/ngx-react-interop/test/entry-points.spec.ts`                                                                                        | S1    | `./server`                                                      |
| `projects/ngx-react-interop/test/server.ts`                                                                                                   | S3    | `renderOnServer`                                                |
| `react/src/lib/server-render-context.ts` (новый)                                                                                              | S2/S3 | `ServerRenderContext`                                           |
| `react/src/lib/scope-outlet.tsx`                                                                                                              | S2/S3 | `container`, портал, серверная ветка                            |
| `react/src/lib/use-angular-view.tsx`                                                                                                          | S5    | серверная ветка                                                 |
| `react/src/public-api.ts`                                                                                                                     | S2    | `ɵServerRenderContext`                                          |
| `src/lib/internal/after-host-render.ts` (новый)                                                                                               | S2    | `afterHostRender`                                               |
| `src/lib/root/react-mount-scheduler.ts` (новый)                                                                                               | S2    | takeover-планировщик                                            |
| `src/lib/root/create-root-tree.ts` (новый)                                                                                                    | S2    | вынесенное дерево root                                          |
| `src/lib/root/tokens.ts`                                                                                                                      | S2    | `REACT_SERVER_RENDERING`, `REACT_ROOT_HOST`, ключ, атрибут      |
| `src/lib/root/react-root-renderer.ts`                                                                                                         | S2    | использует `createRootTree`                                     |
| `src/lib/bridge/render-react-bridge.ts`                                                                                                       | S2/S3 | `afterHostRender`, `container`, атрибуты, `parked`              |
| `src/lib/bridge/angular-nodes.tsx`                                                                                                            | S3    | `data-nri-content-id`                                           |
| `src/lib/bridge/react-slot.ts`                                                                                                                | S2    | `afterHostRender`                                               |
| `src/lib/scope/react-scope.ts`, `portal-host.ts`, `react-environment-scope.ts`                                                                | S2    | `afterHostRender`, `container`, `REACT_ROOT_HOST`               |
| `src/public-api.ts`                                                                                                                           | S2    | `ɵ`-экспорты (раздел 4.3)                                       |
| `server/src/**` (новый entry point)                                                                                                           | S1/S3 | раздел 5.7                                                      |
| `projects/ssr-app/**` (новое приложение)                                                                                                      | S1/S7 | страницы, конфиги, E2E                                          |
| `projects/showcase/src/stories/ssr/**`, `scenarios.ts`, `scenario-matrix.stories.ts`, `i18n/messages.ts`                                      | S7    | story, фикстуры, матрица                                        |
| `projects/showcase/src/stories/guides/server-rendering.mdx`, `compatibility.mdx`, `troubleshooting.mdx`                                       | S6/S7 | гайды                                                           |
| `docs/adr/0013-server-rendering.md`, `0004-ssr.md`, `README.md`; `docs/plan.md`; `README.md`; `CHANGELOG.md`; `CLAUDE.md`; `.claude/skills/*` | S0/S7 | документация                                                    |

Ориентировочная трудоёмкость: S0 2–3 дня, S1 1–2, S2 1–2, S3 3–5, S4 2–3, S5 2–3, S6 2, S7 2–3 → **15–23 рабочих дня**.
