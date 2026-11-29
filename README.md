# ngx-react-interop

> Use React components — for example [`@mui/material`](https://mui.com/material-ui/) — in **zoneless, signal-based Angular** applications.

> **[Documentation and live examples](https://mokeev1995.github.io/ngx-react-interop/)** · [Changelog](CHANGELOG.md) · [Roadmap](docs/plan.md)

## Why

Wrapping React components in Angular is easy once. It gets hard at scale:

- every React "island" needs its own `ThemeProvider`, `QueryClientProvider`, …
- React context from a parent component (MUI `List` → `ListItem`) does not reach children rendered in another island;
- React code needs Angular services, signals, RxJS streams and `resource()` data;
- forms, content projection and routing all need glue code.

`ngx-react-interop` renders every bridged component as a **portal into one shared React tree**. You declare React contexts **once**, at the top, the way you would in a React app.

## Features

| Area             | What you get                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bridges          | `injectReactComponent(Button)`: signal `input()`s become props, `output()`s become `onX` callbacks; `injectReactProps()` for children a parent renders itself |
| Contexts         | `provideReactInterop(withReactProviders(...))`, nested `<react-scope>`, route-level `provideReactScope()`                                                     |
| Nested bridges   | A bridge inside another bridge sees the parent's React context (`List` → `ListItem`)                                                                          |
| Angular → React  | `useInject`, `useSignal`, `useWritableSignal`, `useObservable`, `useResource`                                                                                 |
| Content          | `ng-content` → `children`, `<ng-template reactSlot>` → named slots and render props                                                                           |
| Angular in React | `<AngularComponent component={...} />`                                                                                                                        |
| Forms            | `ControlValueAccessor` (Reactive and template-driven) and Signal Forms `FormValueControl` / `FormCheckboxControl`                                             |
| Routing          | Angular Router owns the URL; adapters for **React Router** and **TanStack Router**                                                                            |
| Testing          | `ngx-react-interop/testing` helpers                                                                                                                           |

## Requirements

| Package                  | Version                                        |
| ------------------------ | ---------------------------------------------- |
| `@angular/core`          | ≥ 22 (zoneless)                                |
| `react`, `react-dom`     | ≥ 19                                           |
| `@angular/forms`         | ≥ 22, optional (`/forms`)                      |
| `@angular/router`        | ≥ 22, optional (`/router` and router adapters) |
| `react-router`           | ≥ 7, optional (`/react-router`)                |
| `@tanstack/react-router` | ≥ 1, optional (`/tanstack-router`)             |

## Quick start

```bash
npm install ngx-react-interop react react-dom @mui/material @emotion/react @emotion/styled
```

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { provideReactInterop, reactProvider, withReactProviders } from 'ngx-react-interop';

export const appConfig: ApplicationConfig = {
  providers: [
    provideReactInterop(withReactProviders(reactProvider(ThemeProvider, { theme: createTheme() }))),
  ],
};
```

```ts
// mui-button.ts
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import Button, { type ButtonProps } from '@mui/material/Button';
import { injectReactComponent } from 'ngx-react-interop';

@Component({
  selector: 'mui-button',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiButton {
  readonly variant = input<ButtonProps['variant']>();
  readonly clicked = output<MouseEvent>();
  protected readonly react = injectReactComponent(Button, { outputs: { clicked: 'onClick' } });
}
```

```html
<mui-button variant="contained" (clicked)="save()">Save</mui-button>
```

## SSR and prerendering

Add `provideReactInteropServer()` to the server config and the HTML that Angular SSR and prerendering produce contains the markup of your React components, with their providers and context applied. The browser takes over without a flash; nothing changes for client-side rendering.

```ts
// app.config.server.ts
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideReactInteropServer } from 'ngx-react-interop/server';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes)), provideReactInteropServer()],
};
```

It needs `@angular/platform-server` (an optional peer dependency). See the _Server rendering_ guide for how it works, limits and recipes (MUI and Emotion included).

## Entry points

| Import                              | Contents                                        |
| ----------------------------------- | ----------------------------------------------- |
| `ngx-react-interop`                 | providers, scopes, bridges, slots               |
| `ngx-react-interop/react`           | React-side hooks and components                 |
| `ngx-react-interop/forms`           | forms integration                               |
| `ngx-react-interop/router`          | Angular Router hooks for React, `<AngularLink>` |
| `ngx-react-interop/react-router`    | React Router adapter                            |
| `ngx-react-interop/tanstack-router` | TanStack Router adapter                         |
| `ngx-react-interop/testing`         | test helpers                                    |
| `ngx-react-interop/server`          | SSR and prerendering of bridges                 |

## Documentation

The documentation site (English and Russian) has the guides (getting started, core concepts, contexts, content, forms, routing, testing, recipes, troubleshooting), live MUI examples for every scenario and the API reference generated from TSDoc. Run it locally with `npm run docs` (ng-doc, `projects/docs`). Storybook (`npm run storybook`) is the internal harness for scenario tests. Architecture decisions are recorded in [`docs/adr`](docs/adr).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Development is test-driven; `npm run verify` runs every quality gate.

## License

[MIT](LICENSE)
