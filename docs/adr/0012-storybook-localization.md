# 0012. Storybook localization (English / Russian)

Status: Accepted (the guides part is superseded by ADR 0014)

## Decision

- **Language switch:** the `storybook-i18n` addon adds the toolbar selector and the `locale` global (`initialGlobals` in `.storybook/preview.ts`). English is the default; story tests run in English.
- **Examples:** every user-visible string of an example lives in `src/i18n/messages.ts` (`en` and `ru`, same keys: a type and `messages.spec.ts` check it). Angular templates call `t(key, params)`, React examples call `useT()`. `t()` reads the module-level `locale` signal, which a global preview decorator copies from the `locale` global, so a language change updates examples in place without remounting.
- **Guides:** ~~MDX with `<En>`/`<Ru>` bodies~~ replaced by [ADR 0014](0014-docs-engine-ng-doc.md): guides are ng-doc pages in two mirrored trees (`/en`, `/ru`). The `messages.ts` + `t()`/`useT()` rules below still apply to showcase examples, now also to ng-doc demos.
- **Language variants** of a story are stories with `globals: { locale: 'ru' }` and tag `!dev`; the scenario matrix ignores them.

## Consequences

- Code panels show `t('key')` calls; the dictionary is in `messages.ts`. Data that users edit in Controls (names, labels) stays English.
- Story descriptions (JSDoc) and aria-labels that tests query stay English; test queries must keep using the English texts.
- A new string needs a key in both languages; a new guide needs both `<En>` and `<Ru>` bodies.
