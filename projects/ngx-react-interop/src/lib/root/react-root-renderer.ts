import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  EnvironmentInjector,
  ErrorHandler,
  Injectable,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { StrictMode, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  ɵInjectorContext as InjectorContext,
  ɵPortalRegistry as PortalRegistry,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { ProvidersOutlet } from './providers-outlet';
import { resolveReactProviders } from './react-provider';
import { REACT_ROOT_PROVIDERS, REACT_STRICT_MODE } from './tokens';

const noop = () => undefined;

/**
 * Owns the single, shared React root of the application (see ADR 0001).
 *
 * The root is created lazily, in the browser only, when the first entry is added; it lives in a
 * `display: contents` container appended to `<body>` and is unmounted when the injector is destroyed.
 * React errors are forwarded to Angular's {@link ErrorHandler}.
 */
@Injectable({ providedIn: 'root' })
export class ReactRootRenderer {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(EnvironmentInjector);
  private readonly errorHandler = inject(ErrorHandler);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly registry = new PortalRegistry<PortalEntry>();
  private mounted?: { readonly root: Root; readonly container: HTMLElement };
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroy());
  }

  /**
   * Renders `entry` in the shared React tree.
   * @returns a disposer removing the entry. On the server or after destruction this is a no-op.
   */
  add(entry: PortalEntry): () => void {
    if (!this.isBrowser || this.destroyed) {
      return noop;
    }
    this.ensureMounted();
    return this.registry.add(entry);
  }

  private ensureMounted(): void {
    if (this.mounted) {
      return;
    }
    const container = this.document.createElement('div');
    container.setAttribute('data-ngx-react-interop-root', '');
    container.style.display = 'contents';
    this.document.body.append(container);

    const report = (error: unknown) => this.errorHandler.handleError(error);
    const root = createRoot(container, {
      onCaughtError: report,
      onUncaughtError: report,
      onRecoverableError: report,
    });
    root.render(this.createTree());
    this.mounted = { root, container };
  }

  private createTree(): ReactNode {
    const providers = resolveReactProviders(this.injector.get(REACT_ROOT_PROVIDERS), this.injector);
    const tree = createElement(
      InjectorContext,
      { value: this.injector },
      createElement(ProvidersOutlet, { providers: signal(providers), registry: this.registry }),
    );
    return this.injector.get(REACT_STRICT_MODE) ? createElement(StrictMode, null, tree) : tree;
  }

  private destroy(): void {
    this.destroyed = true;
    this.mounted?.root.unmount();
    this.mounted?.container.remove();
    this.mounted = undefined;
  }
}
