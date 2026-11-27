import { use, useId, useLayoutEffect, useRef, type HTMLAttributes, type Ref } from 'react';
import {
  ɵScopeOutlet as ScopeOutlet,
  ɵServerRenderContext as ServerRenderContext,
  type ɵPortalEntry as PortalEntry,
  type ɵPortalRegistry as PortalRegistry,
} from 'ngx-react-interop/react';

/** Where Angular content of a bridge waits while React does not render it. */
export interface ParkedContent {
  /**
   * Holds the content nodes (projected content and the bridge's own template) while React does
   * not render them; registered as a scope like the host. Nodes Angular control flow inserts later
   * land next to their anchors, so the whole fragment (or container) content moves, not a list.
   */
  readonly parking: DocumentFragment;
  /** The bridge's scope: nested bridges in the content render through it. */
  readonly registry: PortalRegistry<PortalEntry>;
}

/**
 * The `children` of a bridged React component (ADR 0008): a `display: contents` span the Angular
 * content nodes are moved into while rendered, plus the outlet of bridges nested in that content.
 * Extra props (e.g. from a parent cloning its child) and `ref` go to the span.
 *
 * @internal
 */
export function AngularNodes({
  parked,
  ref,
  ...rest
}: { parked: ParkedContent; ref?: Ref<HTMLSpanElement> } & HTMLAttributes<HTMLSpanElement>) {
  const container = useRef<HTMLSpanElement | null>(null);
  const server = use(ServerRenderContext);
  const id = useId();
  // Server: the content is moved into this position after rendering (ADR 0013).
  if (server) server.contents.set(id, parked.parking);

  useLayoutEffect(() => {
    const element = container.current as HTMLSpanElement;
    // The container's only DOM children are Angular nodes: React renders portals there, no DOM.
    element.prepend(...parked.parking.childNodes);
    return () => parked.parking.append(...element.childNodes);
  }, [parked]);

  return (
    <span
      {...rest}
      ref={(element) => {
        container.current = element;
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
      }}
      style={{ display: 'contents', ...rest.style }}
      data-nri-content=""
      data-nri-content-id={server ? id : undefined}
    >
      <ScopeOutlet registry={parked.registry} />
    </span>
  );
}
