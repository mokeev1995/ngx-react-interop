---
keyword: IntroductionPage
---

Use React components (for example `@mui/material`) in zoneless, signal-based Angular (22+) applications.

Every bridged component renders as a **portal into one shared React tree**. You declare React contexts (theme, query client, router) **once**, at the top, the way you would in a React app, and every bridge sees them.

## What you can do

- **Bridge a component** in a few lines: signal `input()`s become props, `output()`s become callbacks. `*BridgingComponentsPage`.
- **Share React context** globally, per element (`<react-scope>`) or per route (`provideReactScope`). `*ReactContextsPage`.
- **Project content**: `ng-content` becomes `children`; `<ng-template reactSlot>` fills named slots and render props; nested bridges see the parent's context. `*ContentPage`.
- **Use Angular from React**: services, tokens, signals, RxJS and `resource()` through hooks, and Angular components inside React. `*AngularDataPage`.
- **Connect forms**: `ControlValueAccessor` and Signal Forms. `*FormsPage`.
- **Route**: Angular Router owns the URL; React Router and TanStack Router run on top. `*RoutingPage`.
- **Test** your bridges. `*TestingPage`.

New here? Start with `*GettingStartedPage`, then `*CoreConceptsPage`. Every example on this site is a working MUI component, and its tabs show the real source. Switch the language (English / Русский) in the navbar; to run the examples locally, use `npm start` (the showcase app).
