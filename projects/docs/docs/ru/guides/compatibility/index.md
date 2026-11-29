---
keyword: CompatibilityRuPage
---

## Версии

- Angular: 22 и новее, zoneless. Библиотека никогда не использует zone.js и `NgZone`.
- React и React DOM: 19 и новее.
- TypeScript: строгий режим. Браузеры: актуальные (те же, что у Angular).

## Необязательные peer-зависимости

Устанавливайте только то, что нужно используемым entry point-ам:

- `ngx-react-interop/forms`: `@angular/forms`
- `ngx-react-interop/router`: `@angular/router`
- `ngx-react-interop/react-router`: `@angular/router`, `react-router` (7+)
- `ngx-react-interop/tanstack-router`: `@angular/router`, `@tanstack/react-router` (1+)
- `ngx-react-interop/server`: `@angular/platform-server`

UI-киты вроде MUI никогда не входят в зависимости библиотеки.

## Известные ограничения

- Data mode React Router и loaders TanStack не поддерживаются (им нужно владеть историей).
- Инкапсуляция Shadow DOM не поддерживается.
- `injectReactComponent` читает экземпляр компонента через внутренний API Angular (ADR 0002); набор тестов защищает это от обновлений Angular.

## SSR

Серверный рендеринг и prerender поддерживаются через `ngx-react-interop/server`; см. гайд `*ServerRenderingRuPage`. Без `provideReactInteropServer()` код остаётся SSR-безопасным: никаких `window` и `document` на уровне модуля, корень React создаётся только в браузере, а на сервере мост рендерит пустой хост без ошибок.
