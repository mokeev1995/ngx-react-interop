import {
  DestroyRef,
  ElementRef,
  Injectable,
  assertInInjectionContext,
  computed,
  inject,
  signal,
  type Signal,
} from '@angular/core';

/** Merges the props that directives contribute to the bridge on one host element (ADR 0003). */
export class ReactPropsAggregator {
  private readonly contributions = signal<readonly Signal<object>[]>([]);

  /** All contributions merged in registration order (later ones win). */
  readonly props = computed(() =>
    Object.assign({}, ...this.contributions().map((contribution) => contribution())),
  );

  add(contribution: Signal<object>): () => void {
    this.contributions.update((all) => [...all, contribution]);
    return () => this.contributions.update((all) => all.filter((c) => c !== contribution));
  }
}

/**
 * One aggregator per host element, created on first use, so neither the bridge nor the directives
 * need extra providers and their creation order does not matter.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class ReactPropsAggregators {
  private readonly byElement = new WeakMap<Element, ReactPropsAggregator>();
  private readonly byScope = new WeakMap<object, ReactPropsAggregator>();

  /** Links a bridge's scope (portal registry) to its aggregator, for slots found by DOM position. */
  linkScope(scope: object, aggregator: ReactPropsAggregator): void {
    this.byScope.set(scope, aggregator);
  }

  /** The aggregator of the bridge that owns `scope`, if `scope` belongs to a bridge. */
  forScope(scope: object | null): ReactPropsAggregator | undefined {
    return scope ? this.byScope.get(scope) : undefined;
  }

  /** The aggregator of the current host element; call in an injection context. */
  forHost(): ReactPropsAggregator {
    const element = inject<ElementRef<Element>>(ElementRef).nativeElement;
    let aggregator = this.byElement.get(element);
    if (!aggregator) {
      aggregator = new ReactPropsAggregator();
      this.byElement.set(element, aggregator);
    }
    return aggregator;
  }
}

/** Props contributed by all directives on the current host element. @internal */
export function injectContributedProps(): Signal<object> {
  return inject(ReactPropsAggregators).forHost().props;
}

/**
 * Adds props to the React component bridged on the same host element, from a directive (applied in
 * a template or as a host directive). This is how integrations such as forms extend any bridge
 * without changing it.
 *
 * Props are merged in this order, later wins: the bridge's mapped inputs and outputs → contributed
 * props (in directive creation order) → the bridge's own `props` option. The contribution is removed
 * when the directive is destroyed.
 *
 * @param props - evaluated reactively: re-run when signals it reads change.
 *
 * @example
 * ```ts
 * @Directive({ selector: 'mui-button[appBusy]' })
 * export class Busy {
 *   readonly appBusy = input(false);
 *   constructor() {
 *     contributeReactProps(() => ({ loading: this.appBusy(), disabled: this.appBusy() }));
 *   }
 * }
 * ```
 */
export function contributeReactProps<P extends object = Record<string, unknown>>(
  props: () => Partial<P>,
): void {
  assertInInjectionContext(contributeReactProps);
  const remove = inject(ReactPropsAggregators).forHost().add(computed(props));
  inject(DestroyRef).onDestroy(remove);
}
