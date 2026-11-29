---
keyword: GettingStartedPage
---

## Install

```bash
npm install ngx-react-interop react react-dom @mui/material @emotion/react @emotion/styled
```

Requirements: Angular 22+ (zoneless, signal APIs), React 19+. `@angular/forms`, `@angular/router`, `react-router` and `@tanstack/react-router` are optional peers, needed only by the entry points that use them (see `*CompatibilityPage`).

## 1. Declare React providers once

`provideReactInterop` is optional: bridges work without it. Use it to wrap all bridges in your React providers.

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideReactInterop(
      withReactProviders(
        reactProvider(ThemeProvider, { theme: createTheme() }),
        reactProvider(CssBaseline),
      ),
    ),
  ],
};
```

## 2. Write a bridge

A bridge is an Angular component that calls `injectReactComponent` in a field initializer. Angular components live in `.ts` files (not `.tsx`).

{{ NgDocActions.demo("ButtonDemo", { expanded: true }) }}

## 3. Use it

```html
<mui-button variant="contained" (clicked)="save()">Save</mui-button>
```

Props update in place (no remount). For a one-off usage without a bridge class, use `<react-component [component]="Chip" [props]="{ label: 'x' }" />`.

## Where next

`*CoreConceptsPage` explains the shared tree. `*BridgingComponentsPage` covers input/output conventions. `*RecipesPage` has MUI theme, Emotion CSP nonce, TanStack Query and lazy loading.
