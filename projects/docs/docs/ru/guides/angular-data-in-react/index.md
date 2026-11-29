---
keyword: AngularDataRuPage
---

React-компоненты, которые рендерит мост (или `<react-component>`), могут использовать сервисы Angular, сигналы, потоки RxJS и ресурсы через хуки из `ngx-react-interop/react`.

```ts
import {
  useInject,
  useObservable,
  useResource,
  useSignal,
  useWritableSignal,
} from 'ngx-react-interop/react';
```

Хуки подчиняются правилам React (вызывайте их на верхнем уровне компонента) и безопасны в StrictMode. Они работают только внутри React, который рендерит ngx-react-interop; в других местах бросают понятную ошибку.

## Внедрение зависимостей

`useInject(token)` работает как `inject()`. Токены разрешаются из **element injector** моста, поэтому React видит:

- провайдеры компонента-моста и его Angular-предков (провайдеры компонентов и маршрутов);
- провайдеры приложения.

Для необязательных токенов используйте `useInject(token, { optional: true })` (`null`, если токена нет), а `useInjector()` вернёт сам injector.

{{ NgDocActions.demo("DependencyInjectionDemo", { expanded: true }) }}

## Сигналы

`useSignal(signal)` возвращает текущее значение любого сигнала Angular (`signal`, `computed`, `input`, `model`) и перерисовывает компонент при его изменении. `useWritableSignal(signal)` возвращает ещё и сеттер, как `useState`: он принимает значение или функцию-обновитель. Сигналы можно передавать в React как props.

Производные значения вычисляйте при рендере (`useSignal(price) * quantity`) или через `computed` в коде Angular.

{{ NgDocActions.demo("SignalsDemo", { expanded: true }) }}

## Observable

`useObservable(source$, options?)` повторяет семантику `toSignal` в Angular:

- без опций значение равно `undefined` до первого значения потока;
- `{ initialValue }` возвращается до первого значения;
- `{ requireSync: true }` сразу читает значение `BehaviorSubject` (или другого источника с повтором). Не используйте с холодными источниками: на них подписываются дважды.

Ошибки бросаются во время рендера, поэтому попадают в error boundary моста и в `ErrorHandler` Angular. Новый экземпляр Observable означает новую подписку: держите источники стабильными (поле сервиса или `computed` в компоненте Angular, как в примере).

{{ NgDocActions.demo("ObservablesDemo", { expanded: true }) }}

## Ресурсы

`useResource(resource)` читает `resource()`, `rxResource()` и `httpResource()`. Он возвращает снимок ресурса, суженный по `status` (`value`, кроме статуса `'error'`, у которого есть `error`), а также `isLoading` и `reload()`. Ошибки возвращаются, а не бросаются, так что компонент может их показать.

{{ NgDocActions.demo("ResourcesDemo", { expanded: true }) }}
