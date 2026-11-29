---
keyword: BridgingComponentsRuPage
---

**Мост** — это обычный компонент Angular, который рендерит React-компонент. Его пишут один раз на React-компонент и используют как любой компонент Angular: с сигналами, биндингами и событиями.

Каждый мост рендерится как **портал в одно общее дерево React** (см. `*ReactContextsRuPage`). Поэтому React-контексты, объявленные один раз наверху, действуют на все мосты, а события React работают как в обычном React-приложении.

## Inputs и outputs

Вызовите `injectReactComponent(Component, options?)` в инициализаторе поля. Он читает объявленные inputs и outputs компонента:

- `foo = input()` или `model()` → prop `foo`. `undefined` не передаётся, поэтому работают значения по умолчанию React.
- `bar = output()` → callback-prop `onBar`, который эмитит свой первый аргумент.
- `input(…, { alias: 'x-y' })` → prop `x-y` (имя, используемое в шаблонах).

Props обновляются **на месте**: React-компонент перерисовывается, а не монтируется заново. Используйте сигнальные inputs: декораторы `@Input()` приводят к ошибке.

{{ NgDocActions.demo("ButtonDemo", { expanded: true }) }}

Опции:

- `outputs`: переименовать output в callback-prop, `{ clicked: 'onClick' }`.
- `exclude`: inputs и outputs, которые не передаются в React.
- `props: () => ({...})`: дополнительные props, пересчитываются при изменении прочитанных сигналов; применяются последними. Нужны для вычисляемых props, например `children` из input `label`, или чтобы передавать callback только иногда:

{{ NgDocActions.demo("ChipDemo", { expanded: true }) }}

## Двусторонняя привязка

`model()` — это и input, и output (`valueChange`). Callback-и React часто передают значение другим аргументом (MUI: `onChange(event, value)`), поэтому его отображают: `{ prop: 'onChange', map: (_event, value) => value }`. Аргументы `map` типизируются по prop React. Эмит **устанавливает** модель, так что собственное значение моста обновляется даже без `[( )]`.

{{ NgDocActions.demo("SliderDemo", { expanded: true }) }}

## Ad-hoc компоненты

Для разовых случаев `<react-component [component] [props]>` рендерит любой React-компонент без класса-моста. Смена `component` рендерит новый компонент, смена `props` обновляет на месте.

{{ NgDocActions.demo("AdHocChipDemo", { expanded: true }) }}

## Refs и императивные API

`injectReactComponent` возвращает `{ props, ref }`. `ref()` — ref React-компонента: DOM-узел или императивный handle; `null` до монтирования.

{{ NgDocActions.demo("RefFocusDemo", { expanded: true }) }}

## Props из директив

Директивы на хосте моста могут добавлять props через `contributeReactProps(() => props)`, не меняя сам мост. Так подключаются интеграции (формы, роутинг). Порядок слияния, последний побеждает: отображённые inputs и outputs → добавленные props (в порядке создания директив) → опция `props` моста.

{{ NgDocActions.demo("PropsFromDirectivesDemo", { expanded: true }) }}

## Дети, которых клонирует React-родитель

Некоторые React-родители клонируют, считают или нумеруют своих детей: MUI `Tabs`, `Select`, `Stepper`, `FormControlLabel` (его `control`). Дочерний мост рендерится отдельным порталом, и такой родитель видит одного непрозрачного ребёнка. Тот же подход помогает там, где важна структура DOM: списки (`ul > li`), таблицы и композиция SVG.

Пусть детей рендерит родитель. Ребёнок вызывает `injectReactProps(Component)` вместо `injectReactComponent`: он получает те же props (inputs, outputs, `model()`, props от директив, опцию `props`) в виде сигнала и сам ничего не рендерит. Родитель собирает детей через `contentChildren()` и передаёт `createElement(Component, child.props())` в `children`. `@for` и `@if` над детьми работают как обычно.

{{ NgDocActions.demo("CollectedChildrenDemo", { expanded: true }) }}

## Playground

Меняйте inputs мостов и смотрите, как MUI обновляется на месте (без повторного монтирования).

### Button

{{ NgDocActions.playground("ButtonPlayground") }}

### Chip

{{ NgDocActions.playground("ChipPlayground") }}

### Slider

{{ NgDocActions.playground("SliderPlayground") }}

### TextField

{{ NgDocActions.playground("TextFieldPlayground") }}

## Заметки

- **Вёрстка.** Вывод React помещается внутрь элемента-хоста. Задайте хостам `display: contents` (как в примерах), чтобы они не влияли на вёрстку.
- **Жизненный цикл.** React-компонент монтируется после первого рендера моста (только в браузере) и размонтируется при уничтожении моста. На сервере мост рендерит пустой хост.
- **Ошибки.** Ошибка рендера уходит в `ErrorHandler` Angular и убирает только вывод этого моста, пока мост не будет создан заново.
