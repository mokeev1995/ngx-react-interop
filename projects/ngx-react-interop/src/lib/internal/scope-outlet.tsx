import { Component, useSyncExternalStore, type ReactNode } from 'react';
import type { PortalRegistry } from './portal-registry';

/** Something rendered by a scope outlet: usually a portal into an Angular host element. */
export interface PortalEntry {
  readonly key: string;
  readonly node: ReactNode;
}

/** Renders every entry of a registry, each isolated by its own error boundary. */
export function ScopeOutlet({ registry }: { registry: PortalRegistry<PortalEntry> }) {
  const entries = useSyncExternalStore(
    registry.subscribe,
    registry.getSnapshot,
    registry.getSnapshot,
  );
  return entries.map((entry) => (
    <EntryErrorBoundary key={entry.key}>{entry.node}</EntryErrorBoundary>
  ));
}

/**
 * Keeps one failing bridge from unmounting the whole shared React tree.
 * A class component because React has no hook-based error boundary API (the one allowed exception
 * to the function-components rule). Errors reach Angular's ErrorHandler via the root's
 * `onCaughtError` option.
 */
class EntryErrorBoundary extends Component<{ children?: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
