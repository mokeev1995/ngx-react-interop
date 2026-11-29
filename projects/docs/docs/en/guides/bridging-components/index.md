---
keyword: BridgingComponentsPage
---

A **bridge** is a regular Angular component that renders a React component. You write it once per React component, and use it like any Angular component, with signals, bindings and events.

Every bridge renders as a **portal into one shared React tree** (see `*ReactContextsPage`). So React contexts declared once at the top apply to all bridges, and React events work as in a React app.

## Inputs and outputs

Call `injectReactComponent(Component, options?)` in a field initializer. It reads the component's declared inputs and outputs:

- `foo = input()` or `model()` → prop `foo`. `undefined` is not passed, so React defaults apply.
- `bar = output()` → callback prop `onBar`, emitting its first argument.
- `input(…, { alias: 'x-y' })` → prop `x-y` (the name used in templates).

Props update **in place**: the React component re-renders, it is not remounted. Use signal inputs: decorator `@Input()`s are reported as an error.

{{ NgDocActions.demo("ButtonDemo", { expanded: true }) }}

Options:

- `outputs`: rename an output to a callback prop, `{ clicked: 'onClick' }`.
- `exclude`: inputs and outputs that are not passed to React.
- `props: () => ({...})`: extra props, re-evaluated when the signals they read change; merged last. Use it to compute props, e.g. `children` from a `label` input, or to pass a callback only sometimes:

{{ NgDocActions.demo("ChipDemo", { expanded: true }) }}

## Two-way binding

A `model()` is an input and an output (`valueChange`). React callbacks often carry the value in another argument (MUI: `onChange(event, value)`), so map it: `{ prop: 'onChange', map: (_event, value) => value }`. The arguments of `map` are typed from the React prop. Emitting **sets** the model, so the bridge's own value updates even without `[( )]`.

{{ NgDocActions.demo("SliderDemo", { expanded: true }) }}

## Ad-hoc components

For one-off usages, `<react-component [component] [props]>` renders any React component without a bridge class. Changing `component` renders the new component; changing `props` updates in place.

{{ NgDocActions.demo("AdHocChipDemo", { expanded: true }) }}

## Refs and imperative APIs

`injectReactComponent` returns `{ props, ref }`. `ref()` is the React ref of the component: a DOM node, or an imperative handle; `null` until mounted.

{{ NgDocActions.demo("RefFocusDemo", { expanded: true }) }}

## Props from directives

Directives on a bridge host can add props with `contributeReactProps(() => props)`, without changing the bridge. This is how integrations (forms, routing) plug in. Merge order, later wins: mapped inputs and outputs → contributed props (in directive creation order) → the bridge's `props` option.

{{ NgDocActions.demo("PropsFromDirectivesDemo", { expanded: true }) }}

## Children that a React parent clones

Some React parents clone, count or index their children: MUI `Tabs`, `Select`, `Stepper`, `FormControlLabel` (its `control`). A bridged child renders as its own portal, so such a parent sees one opaque child. The same approach helps where the DOM structure matters: lists (`ul > li`), tables and SVG composition.

Let the parent render its children. The child calls `injectReactProps(Component)` instead of `injectReactComponent`: it gets the same props (inputs, outputs, `model()`s, props contributed by directives, the `props` option) as a signal and renders nothing. The parent collects the children with `contentChildren()` and passes `createElement(Component, child.props())` as `children`. `@for` and `@if` over the children keep working.

{{ NgDocActions.demo("CollectedChildrenDemo", { expanded: true }) }}

## Playground

Change the inputs of the bridges and watch MUI update in place (no remount).

### Button

{{ NgDocActions.playground("ButtonPlayground") }}

### Chip

{{ NgDocActions.playground("ChipPlayground") }}

### Slider

{{ NgDocActions.playground("SliderPlayground") }}

### TextField

{{ NgDocActions.playground("TextFieldPlayground") }}

## Notes

- **Layout.** The React output is placed inside the host element. Give hosts `display: contents` (as in the examples) so they do not affect layout.
- **Lifecycle.** The React component mounts after the bridge's first render (browser only) and unmounts when the bridge is destroyed. On the server a bridge renders an empty host.
- **Errors.** A render error is reported to Angular's `ErrorHandler` and removes only that bridge's output, until the bridge is re-created.
- **Content.** `ng-content` → `children` and named slots are coming in a later release.
