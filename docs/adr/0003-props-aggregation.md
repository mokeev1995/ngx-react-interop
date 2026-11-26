# 0003 — Props aggregation for extensibility

**Status:** Accepted

## Context

Forms (CVA, Signal Forms), routing links and future integrations need to add props such as `value`, `onChange`, `onBlur` or `error` to a bridge without editing every bridge.

## Decision

Each bridge host provides a `ReactPropsAggregator`. Directives on the same host (`hostDirectives` or template-applied, e.g. `formControlName`) contribute `Signal<Partial<Props>>` objects. The final props are merged in a fixed order: bridge mapping → contributions → explicit `props` override.

## Consequences

- Open/closed: new integrations are new directives, not bridge changes.
- The merge order must be documented. Conflicting contributions are a usage error, reported in dev mode.
