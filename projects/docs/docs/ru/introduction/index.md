---
keyword: IntroductionRuPage
---

Используйте React-компоненты (например, `@mui/material`) в zoneless Angular 22+ на сигналах.

Каждый мост рендерится как **портал в одно общее дерево React**. Вы объявляете React-контексты (тема, query client, роутер) **один раз**, наверху, как в React-приложении, и каждый мост их видит.

## Что можно делать

- **Подключить компонент** в несколько строк: сигнальные `input()` становятся props, `output()` — callback-ами. `*BridgingComponentsRuPage`.
- **Делиться React-контекстом** глобально, для элемента (`<react-scope>`) или маршрута (`provideReactScope`). `*ReactContextsRuPage`.
- **Проецировать контент**: `ng-content` становится `children`; `<ng-template reactSlot>` заполняет именованные слоты и render props; вложенные мосты видят контекст родителя. `*ContentRuPage`.
- **Использовать Angular из React**: сервисы, токены, сигналы, RxJS и `resource()` через хуки, а также компоненты Angular внутри React. `*AngularDataRuPage`.
- **Подключать формы**: `ControlValueAccessor` и Signal Forms. `*FormsRuPage`.
- **Маршрутизировать**: URL принадлежит Angular Router, а React Router и TanStack Router работают поверх него. `*RoutingRuPage`.
- **Тестировать** мосты. `*TestingRuPage`.

Впервые здесь? Начните с `*GettingStartedRuPage`, затем `*CoreConceptsRuPage`. Каждый пример на этом сайте — работающий компонент MUI, а его вкладки показывают настоящий исходный код. Язык (English / Русский) переключается в навбаре; чтобы запустить примеры локально, используйте `npm start` (приложение showcase).
