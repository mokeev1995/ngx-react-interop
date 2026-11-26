# 0003 — Props aggregation for extensibility

**Status:** Accepted

## Context

Forms (CVA, Signal Forms), routing links and future integrations need to add props such as `value`, `onChange`, `onBlur` or `error` to a bridge without editing every bridge.

## Decision

Each bridge host element has a `ReactPropsAggregator`. Directives on the same host (`hostDirectives` or template-applied, e.g. `formControlName`) contribute props through the public `contributeReactProps(() => props)`, which is computed and removed when the directive is destroyed. The final props are merged in a fixed order, later wins: bridge mapping → contributions (in directive creation order) → explicit `props` override.

Aggregators are kept by a root service in a `WeakMap` keyed by the host element and created on first use. So neither bridges nor directives declare providers, and it does not matter whether the component or a directive is created first.

## Consequences

- Open/closed: new integrations are new directives, not bridge changes.
- The merge order is documented in the bridging guide. Conflicting contributions are not reported: later wins (YAGNI until a real conflict appears).
