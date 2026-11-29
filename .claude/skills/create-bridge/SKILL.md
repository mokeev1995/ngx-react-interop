---
name: create-bridge
description: Create an Angular bridge component for a React component (e.g. an MUI component) in the showcase, with test, story and docs. Use when adding a new MUI example or bridge.
---

# Create a bridge

Bridges for examples live in `projects/showcase/src/bridges/mui/<name>.ts`. The library never ships UI-kit bridges.

1. **Test first** (`<name>.spec.ts`): the bridge renders the React component, inputs update props in place, outputs emit, cleanup on destroy.
2. **Bridge** (signal API only):
   ```ts
   @Component({
     selector: 'mui-chip',
     template: '<ng-content />',
     host: { style: 'display: contents' },
     changeDetection: ChangeDetectionStrategy.OnPush,
   })
   export class MuiChip {
     readonly label = input<ChipProps['label']>();
     readonly deleted = output<Event>();
     protected readonly react = injectReactComponent(Chip, { outputs: { deleted: 'onDelete' } });
   }
   ```
   - Type inputs from the React props type (`ChipProps['x']`).
   - Name outputs as Angular events (past tense or noun) and map them to `onX` via `outputs`.
   - Content and slots need `template: '<ng-content />'`: content becomes `children`, `<ng-template reactSlot="icon">` sets a prop, nested bridges see this component's React context (ADR 0008).
   - Map callbacks with extra arguments via `outputs: { x: { prop: 'onX', map: (_event, value) => value } }`.
   - Bridge files are `.ts` (Angular components never in `.tsx`); build React elements with `createElement`.
   - Forms: see the `/forms` helpers.
3. **Story + docs:** follow the `write-docs` skill (MUI example, code panel, `play`, args reactivity, scenario matrix).
4. **ng-doc demo + guide section in both languages:** a demo in `projects/docs/docs/demos/<area>/`, a section in `docs/en` and `docs/ru`, an entry in `docs/scenario-pages.ts` (`write-docs` skill).
5. If the bridge has a new kind of content or slots, add it to a page of `projects/ssr-app` and check it in `npm run test:ssr` (server rendering, ADR 0013).
6. `npm run verify`.
