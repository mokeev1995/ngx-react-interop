# Contributing

Thanks for helping build `ngx-react-interop`.

## Setup

```bash
npm ci
npx playwright install chromium   # browser for story tests
```

Node ≥ 22.12 is required (CI uses Node 24).

## Workflow

1. **Test first.** Add a failing test next to the code (`*.spec.ts` / `*.spec.tsx`), make it pass, then refactor.
2. **Document as you go.** Add TSDoc to every public symbol. Add a Storybook story with an MUI example, a `play` test and an args-reactivity check, plus an MDX guide section.
3. **Record notable changes** in `CHANGELOG.md` under _Unreleased_.
4. **Record architectural decisions** as a new file in `docs/adr/`.
5. Guides are MDX files in `projects/showcase/src/stories/guides`; the ng-doc site in `projects/docs` (`npm run docs` to serve, `npm run docs:build` to build with the showcase) holds the guides and the API reference generated from TSDoc.
6. Showcase texts and guides are bilingual (English / Russian); see "Localization" in [CLAUDE.md](CLAUDE.md).
7. Run **`npm run verify`** before opening a pull request.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).

Coding conventions (Angular signal-only APIs, React hooks rules, SOLID/KISS/YAGNI/DRY, SSR-safety) are listed in [CLAUDE.md](CLAUDE.md).
