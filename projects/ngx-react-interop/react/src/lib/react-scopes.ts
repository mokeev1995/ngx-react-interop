import { Injectable } from '@angular/core';
import type { PortalRegistry } from './portal-registry';
import type { PortalEntry } from './scope-outlet';

/**
 * Where React content for Angular elements is rendered (ADR 0008). Bridge hosts and containers of
 * Angular views mounted by React register a portal registry; a bridge renders into the registry of
 * its closest registered ancestor, so it sits at that position in the React tree and sees the
 * React context there.
 *
 * @internal exported as `ɵReactScopes` for the core.
 */
@Injectable({ providedIn: 'root' })
export class ReactScopes {
  private readonly registries = new WeakMap<Node, PortalRegistry<PortalEntry>>();

  /** Makes `element` a scope; returns a function that removes it. */
  register(element: Node, registry: PortalRegistry<PortalEntry>): () => void {
    this.registries.set(element, registry);
    return () => {
      if (this.registries.get(element) === registry) {
        this.registries.delete(element);
      }
    };
  }

  /** The registry of the closest registered ancestor of `node` (not `node` itself), or `null`. */
  closest(node: Node): PortalRegistry<PortalEntry> | null {
    for (let current = node.parentNode; current; current = current.parentNode) {
      const registry = this.registries.get(current);
      if (registry) {
        return registry;
      }
    }
    return null;
  }
}
