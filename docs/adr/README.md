# Architecture Decision Records

Short records of decisions that shape the library. Template: **Status · Context · Decision · Consequences**.
Add a new numbered file for every architectural decision. Supersede old records instead of rewriting them.

| #                                           | Title                                                    | Status             |
| ------------------------------------------- | -------------------------------------------------------- | ------------------ |
| [0001](0001-single-root-portals.md)         | One React root, bridges as portals                       | Accepted           |
| [0002](0002-bridge-api.md)                  | `injectReactComponent` bridge API                        | Accepted           |
| [0003](0003-props-aggregation.md)           | Props aggregation for extensibility                      | Accepted           |
| [0004](0004-ssr.md)                         | SSR deferred, code kept SSR-safe                         | Superseded by 0013 |
| [0005](0005-toolchain.md)                   | Toolchain (Phase 0 spike results)                        | Accepted           |
| [0006](0006-routing-single-url-owner.md)    | Angular Router as the single URL owner                   | Accepted           |
| [0007](0007-react-hooks-entry-point.md)     | React hooks and the `/react` entry point                 | Accepted           |
| [0008](0008-content-slots-nested-scopes.md) | Content, slots, nested bridges, Angular in React         | Accepted           |
| [0009](0009-nested-and-route-scopes.md)     | Nested scopes: `<react-scope>` and `provideReactScope()` | Accepted           |
| [0010](0010-forms.md)                       | Forms: `ReactValueAccessor`, Signal Forms, sync flush    | Accepted           |
| [0011](0011-routing-adapters.md)            | Routing adapters (`/router`, React Router, TanStack)     | Accepted           |
| [0012](0012-storybook-localization.md)      | Storybook localization (English / Russian)               | Accepted           |
| [0013](0013-server-rendering.md)            | Server rendering and prerendering of bridges             | Accepted           |
| [0014](0014-docs-engine-ng-doc.md)          | Documentation engine: ng-doc, Storybook as test harness  | Accepted           |
