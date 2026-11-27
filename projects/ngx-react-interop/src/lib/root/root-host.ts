import { InjectionToken, inject } from '@angular/core';
import type { ReactNode } from 'react';
import { ReactRootRenderer } from './react-root-renderer';

/**
 * @internal Where top-level bridges and scopes render: the shared root renderer, replaced on the
 * server by the server root (ADR 0013). Core code depends on this token, not on the server code.
 */
export interface RootHost {
  /** Renders `entry` (structurally the `PortalEntry` of `ngx-react-interop/react`). */
  add(entry: {
    readonly key: string;
    readonly node: ReactNode;
    readonly container?: Element;
  }): () => void;
}

/** @internal See {@link RootHost}. */
export const REACT_ROOT_HOST = new InjectionToken<RootHost>('REACT_ROOT_HOST', {
  providedIn: 'root',
  factory: () => inject(ReactRootRenderer),
});
