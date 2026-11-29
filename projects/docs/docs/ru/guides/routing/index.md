---
keyword: RoutingRuPage
---

**URL принадлежит Angular Router.** Только он слушает историю браузера. React-роутеры работают поверх него: берут локацию из Angular, а каждая навигация идёт через `Router.navigateByUrl`. Поэтому guards и resolvers Angular срабатывают и на навигации, начатой в React, отменённая навигация до React не доходит, а back/forward остаются согласованными.

Angular владеет верхними сегментами; React-подприложение монтируется на wildcard-маршрут (`{ path: 'catalog', children: [{ path: '**', component: CatalogPage }] }`) и использует этот URL как `basename`.

## Angular Router в React (`ngx-react-interop/router`)

- `useAngularLocation()` возвращает текущую локацию и перерисовывает компонент после каждой завершённой навигации.
- `useAngularNavigate()` возвращает стабильную функцию `navigate(url, { replace, state })`.
- `useRouteParams()`, `useQueryParams()`, `useRouteData()` читают ближайший `ActivatedRoute` элемента моста.
- `<AngularLink to>` — это `<a href>`, который навигирует через Angular. Клики с Ctrl/Cmd/Shift/Alt, средней кнопкой и `target="_blank"` сохраняют поведение браузера. Используйте как `component` в MUI.

{{ NgDocActions.demo("AngularRouterDemo", { expanded: true }) }}

## React Router (`ngx-react-interop/react-router`)

Установите `react-router` (v7 или новее). `<AngularRouter basename>` заменяет `BrowserRouter`; внутри работают `<Routes>`, `<Link>`, `useNavigate` и `useLocation`. `withReactRouter()` даёт то же самое как корневой провайдер. Поддерживается только declarative mode.

{{ NgDocActions.demo("ReactRouterDemo", { expanded: true }) }}

## TanStack Router (`ngx-react-interop/tanstack-router`)

Установите `@tanstack/react-router`. Создайте роутер с `history: createAngularHistory()` (в injection context) и `basepath`; типобезопасные `Link` и search-параметры продолжают работать. `blocker` TanStack блокируют только навигацию, начатую из TanStack: для остального используйте guards `canDeactivate` Angular.

{{ NgDocActions.demo("TanStackRouterDemo", { expanded: true }) }}

## Ограничения

- Data mode React Router (loaders, actions) и loaders TanStack должны владеть историей и не поддерживаются.
- На этом сайте примеры роутеров работают в приложении showcase внутри iframe с hash-адресами, поэтому адресная строка страницы не меняется. В вашем приложении используется обычная настройка `provideRouter()`.
