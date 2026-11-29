---
name: verify
description: Run every quality gate of ngx-react-interop (format, lint, types, unit tests with coverage, library build and package checks, Storybook build and story tests, docs site build and tests). Use before declaring any task done.
---

# Verify

```bash
npm run verify
```

It runs, in order, and stops at the first failure:

| Gate                            | Script                                 |
| ------------------------------- | -------------------------------------- |
| Formatting                      | `format:check` (fix: `npm run format`) |
| Lint                            | `lint` (fix: `npm run lint:fix`)       |
| Types incl. stories             | `typecheck`                            |
| Library tests + 90% coverage    | `test:coverage`                        |
| All unit tests                  | `test`                                 |
| Library build (APF)             | `build`                                |
| Package correctness             | `check:package` (publint + attw)       |
| Storybook build                 | `build-storybook`                      |
| Stories + play tests (Chromium) | `test:stories`                         |
| SSR app build + E2E (Node)      | `test:ssr`                             |
| Docs site build + tests         | `test:docs` (runs `docs:build`)        |

First run on a machine: `npx playwright install chromium`.
Report failures with their output; never skip a gate silently.
