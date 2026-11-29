---
keyword: ContentPage
---

Give a bridge `template: '<ng-content />'` and Angular content flows into React: as `children`, as named slots, as render props. Bridges nested in that content render inside the parent's React tree. In the other direction, React code can render Angular templates and components.

## `ng-content` → `children`

Content between the bridge tags becomes the React component's `children`. It stays Angular content: bindings, signals, `@if`/`@for` and change detection keep working. It is placed exactly where the React component renders `children`, and it waits outside the DOM while the component does not render them.

- No content (or only whitespace) means no `children`, so React defaults apply.
- An explicit `children` prop from the bridge (e.g. `props: () => ({ children: this.label() })`) wins, unless it is `undefined`.
- The content sits in a `<span style="display: contents">`. Components that measure their child (`Tooltip` anchoring) should get an element with a box.

{{ NgDocActions.demo("ChildrenDemo", { expanded: true }) }}

## Named slots

`<ng-template reactSlot="startIcon">` passes a template as a `ReactNode` prop. Put it directly in the bridge content, optionally inside `@if`/`@for`: when the template goes away, so does the prop.

{{ NgDocActions.demo("NamedSlotsDemo", { expanded: true }) }}

## Render props

Add `[reactSlotParams]="['value']"` and the prop becomes a function. Its arguments are the template context: the first is `$implicit` (`let-value`), each name is available as `let-x="name"`.

{{ NgDocActions.demo("RenderPropDemo", { expanded: true }) }}

Some render props must spread props from the component onto their result, like `Autocomplete.renderOption(props, option)`. Write those in the bridge's `props` option and render the Angular template with `AngularTemplate` from `ngx-react-interop/react`:

{{ NgDocActions.demo("OptionTemplatesDemo", { expanded: true }) }}

## Nested bridges and React context

A bridge inside another bridge's content renders inside that bridge's React tree, so it gets the React context there: MUI `List` → `ListItemButton` (`dense`), `RadioGroup` → `Radio` (`name`, `value`, `onChange`), the theme everywhere. Nothing to configure. It works through Angular components, slots and templates in between, because the position in the DOM decides.

{{ NgDocActions.demo("NestedBridgesDemo", { expanded: true }) }}

Components that inspect or clone their `children` (`Tabs`, `Select`, `ToggleButtonGroup`, `Stepper`) see one opaque child, not your items. For those, pass items as data in a bridge input.

## Portals

MUI renders `Dialog`, `Menu` and `Popover` in a portal at the end of `<body>`. Angular content and nested bridges move along and keep working.

{{ NgDocActions.demo("DialogDemo", { expanded: true }) }}

## Angular inside React

React code rendered by a bridge can render Angular back:

- `<AngularTemplate template={templateRef} context={...} />` renders an `<ng-template>`;
- {% raw %}`<AngularComponent component={Type} inputs={{...}} outputs={{...}} />`{% endraw %} renders a standalone component. Inputs update in place; outputs call the latest callbacks (`valueChange` for a `model()`).

Both use the injector of the surrounding bridge and are destroyed on unmount. Bridges inside them render at that position of the React tree.

{{ NgDocActions.demo("AngularComponentDemo", { expanded: true }) }}
