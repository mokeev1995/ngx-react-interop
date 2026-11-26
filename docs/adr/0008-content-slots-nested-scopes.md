# 0008 — Content, slots, nested bridges and Angular inside React

**Status:** Accepted · 2026-11-26

## Context

Phase 4 brings Angular content into React (`ng-content` → `children`, named slots, render props), Angular components into React code, and React context from a bridged component (MUI `List` → `ListItem`) to the bridges nested in its content.

Plain bridges cannot add providers to their own component (`inject*()` runs inside it), so DI cannot carry "the nearest bridge" to nested content without asking every bridge author for boilerplate.

## Decision

- **Scopes by DOM position.** `ReactScopes` (root service in `/react`) maps elements to portal registries. Every bridge host registers itself on creation, and so does every container where React mounts Angular views (`AngularTemplate`, `AngularComponent`). A bridge mounts into the registry of the closest registered ancestor element (else the shared root). That is the position React renders it in, so it sees the React context there. This matches React's own rule: nested in the DOM = nested in the tree. A registry is rendered by a `ScopeOutlet` placed next to the Angular nodes it belongs to.
- **Timing.** Bridges mount in `afterNextRender`, after Angular has projected content into its host, and in creation order (parents first). A nested bridge may look up its scope before its parent's content moved into React: the parent's **host** registry is therefore the one rendered at the `children` position.
- **`ng-content` → `children`.** When the bridge mounts, the Angular nodes in its host (projected content and the bridge's own template) are captured. If any of them is content (not whitespace, not a slot anchor), `children` is an internal element: a `display: contents` `<span>` that the nodes are moved into, plus the host's `ScopeOutlet`. Anchors move with the nodes, so `@if`/`@for` keep working, and so does change detection.
- **Props without `undefined`.** The final props of a bridge drop `undefined` values, so `props: () => ({ children: this.label() })` does not erase projected content when `label` is unset.
- **Slots.** `<ng-template reactSlot="startIcon">` sets a `ReactNode` prop; with `[reactSlotParams]="['value']"` it sets a render prop whose arguments become template context (`$implicit` is the first). The directive finds its bridge by DOM position (its anchor is projected into the bridge host), through `ReactPropsAggregators.closest()`, and contributes the prop. A bridge template must contain `<ng-content />` for slots and children.
- **Angular inside React** (`/react`): `<AngularTemplate template context>` and `<AngularComponent component inputs outputs>`. They share `useAngularView`: create the view, attach it to `ApplicationRef`, move its root nodes into a container, register the container as a scope, destroy on unmount (StrictMode-safe). The injector comes from the surrounding bridge.
- Portal registry, `ScopeOutlet` and `ReactScopes` move to `/react` (exported as `ɵ`), so `/react` stays independent of the core (ADR 0007).

## Consequences

- No author boilerplate: nesting, children and slots work for every bridge with `<ng-content />`.
- React components that inspect or clone their `children` (`Tabs`, `Select`, `ToggleButtonGroup`, `Stepper`) see one opaque child. Context-based compositions (`List`, `RadioGroup`, `Card`) work. Pass items as data for the others.
- Render props whose result must carry props from the component (`Autocomplete.renderOption(props, option)`) need a small React wrapper in the bridge's `props` option, using `AngularTemplate`.
- `display: contents` containers have no box: components that measure their child (`Tooltip` anchoring) should wrap content in an element.
- Angular components must not live in `.tsx` files: Storybook's Analog compiler then drops their signal input/output metadata (found while building the Phase 4 stories).
- Bridges mounted by React views (inside `AngularComponent` or slot templates) mount one Angular render later than their parent; tests wait with `findBy*` or several `flush()` rounds.
