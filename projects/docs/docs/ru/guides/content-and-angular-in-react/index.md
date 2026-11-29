---
keyword: ContentRuPage
---

Дайте мосту `template: '<ng-content />'`, и контент Angular потечёт в React: как `children`, как именованные слоты, как render props. Мосты, вложенные в этот контент, рендерятся внутри дерева React родителя. В обратную сторону React-код может рендерить шаблоны и компоненты Angular.

## `ng-content` → `children`

Контент между тегами моста становится `children` React-компонента. Он остаётся контентом Angular: биндинги, сигналы, `@if`/`@for` и change detection продолжают работать. Он помещается ровно туда, где React-компонент рендерит `children`, а пока компонент их не рендерит, ждёт вне DOM.

- Нет контента (или только пробелы) — нет и `children`, поэтому работают значения по умолчанию React.
- Явный prop `children` из моста (например, `props: () => ({ children: this.label() })`) побеждает, если он не `undefined`.
- Контент лежит в `<span style="display: contents">`. Компонентам, которые измеряют своего потомка (привязка `Tooltip`), нужно давать элемент с рамкой.

{{ NgDocActions.demo("ChildrenDemo", { expanded: true }) }}

## Именованные слоты

`<ng-template reactSlot="startIcon">` передаёт шаблон как prop типа `ReactNode`. Размещайте его прямо в контенте моста, при желании внутри `@if`/`@for`: когда шаблон исчезает, исчезает и prop.

{{ NgDocActions.demo("NamedSlotsDemo", { expanded: true }) }}

## Render props

Добавьте `[reactSlotParams]="['value']"`, и prop станет функцией. Её аргументы — контекст шаблона: первый — `$implicit` (`let-value`), каждое имя доступно как `let-x="name"`.

{{ NgDocActions.demo("RenderPropDemo", { expanded: true }) }}

Некоторые render props должны раскрывать props компонента в результат, как `Autocomplete.renderOption(props, option)`. Пишите их в опции `props` моста и рендерите шаблон Angular через `AngularTemplate` из `ngx-react-interop/react`:

{{ NgDocActions.demo("OptionTemplatesDemo", { expanded: true }) }}

## Вложенные мосты и контекст React

Мост внутри контента другого моста рендерится внутри его дерева React, поэтому получает его React-контекст: MUI `List` → `ListItemButton` (`dense`), `RadioGroup` → `Radio` (`name`, `value`, `onChange`), тема везде. Настраивать ничего не нужно. Это работает через компоненты Angular, слоты и шаблоны между ними, потому что решает позиция в DOM.

{{ NgDocActions.demo("NestedBridgesDemo", { expanded: true }) }}

Компоненты, которые изучают или клонируют свои `children` (`Tabs`, `Select`, `ToggleButtonGroup`, `Stepper`), видят один непрозрачный элемент, а не ваши пункты. Для них передавайте пункты данными через input моста.

## Порталы

MUI рендерит `Dialog`, `Menu` и `Popover` в портале в конце `<body>`. Контент Angular и вложенные мосты уходят вместе с ними и продолжают работать.

{{ NgDocActions.demo("DialogDemo", { expanded: true }) }}

## Angular внутри React

React-код, который рендерит мост, может рендерить Angular обратно:

- `<AngularTemplate template={templateRef} context={...} />` рендерит `<ng-template>`;
- {% raw %}`<AngularComponent component={Type} inputs={{...}} outputs={{...}} />`{% endraw %} рендерит standalone-компонент. Inputs обновляются на месте; outputs вызывают последние callback-и (`valueChange` для `model()`).

Оба используют injector окружающего моста и уничтожаются при размонтировании. Мосты внутри них рендерятся в этой позиции дерева React.

{{ NgDocActions.demo("AngularComponentDemo", { expanded: true }) }}
