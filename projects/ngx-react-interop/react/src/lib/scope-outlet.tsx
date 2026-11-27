import {
  Component,
  Suspense,
  createElement,
  use,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import type { PortalRegistry } from './portal-registry';
import { ServerRenderContext, type ServerRenderState } from './server-render-context';

/** Something rendered by a scope outlet: usually a portal into an Angular host element. */
export interface PortalEntry {
  readonly key: string;
  readonly node: ReactNode;
  /** Element the node renders into (as a portal). Omitted: the node renders in place. */
  readonly container?: Element;
}

/** Renders every entry of a registry, each isolated by its own error boundary. */
export function ScopeOutlet({ registry }: { registry: PortalRegistry<PortalEntry> }) {
  const entries = useSyncExternalStore(
    registry.subscribe,
    registry.getSnapshot,
    registry.getSnapshot,
  );
  const server = use(ServerRenderContext);
  return entries.map((entry) =>
    server ? (
      // On the server error boundaries do not work: a failing entry falls back to nothing.
      <Suspense key={entry.key} fallback={null}>
        {serverNode(entry, server)}
      </Suspense>
    ) : (
      <EntryErrorBoundary key={entry.key}>
        {entry.container ? createPortal(entry.node, entry.container) : entry.node}
      </EntryErrorBoundary>
    ),
  );
}

/**
 * Portals are not supported by the server renderer, so an entry with a container renders into a
 * marker element that the server moves into the container afterwards (ADR 0013). Recording the
 * container during render is the one side effect allowed in render code, server branch only.
 */
function serverNode(entry: PortalEntry, server: ServerRenderState): ReactNode {
  if (!entry.container) {
    return entry.node;
  }
  server.containers.set(entry.key, entry.container);
  return createElement('nri-ssr-portal', { 'data-nri-key': entry.key }, entry.node);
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
