import { createContext } from 'react';

/**
 * State of one server render pass (ADR 0013). The context is `null` in the browser, so every
 * server branch of React code is a no-op there.
 *
 * @internal exported as `ɵServerRenderState` for `ngx-react-interop/server`.
 */
export interface ServerRenderState {
  /** Marker key → element the entry renders into (the bridge or scope host). */
  readonly containers: Map<string, Element>;
  /** Content id → parked Angular content of a bridge (the `children` position). */
  readonly contents: Map<string, DocumentFragment>;
  /** View id → container element holding the nodes of an Angular view created during the render. */
  readonly views: Map<string, Element>;
  /** Runs the mounts queued while creating Angular views during the render. */
  readonly flushMounts: () => void;
  /** The server document. */
  readonly document: Document;
}

/** @internal See {@link ServerRenderState}. */
export const ServerRenderContext = createContext<ServerRenderState | null>(null);
