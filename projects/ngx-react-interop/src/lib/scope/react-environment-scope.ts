import {
  DestroyRef,
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  inject,
  signal,
} from '@angular/core';
import {
  ɵInjectorContext as InjectorContext,
  ɵPortalRegistry as PortalRegistry,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { createElement } from 'react';
import { ProvidersOutlet } from '../root/providers-outlet';
import { resolveReactProviders, type ReactProviderDefinition } from '../root/react-provider';
import { ReactRootRenderer } from '../root/react-root-renderer';

/** React providers of an environment (route) scope; multi, one group per `provideReactScope`. */
export const REACT_SCOPE_PROVIDERS = new InjectionToken<readonly ReactProviderDefinition[][]>(
  'REACT_SCOPE_PROVIDERS',
);

let nextKey = 0;

/**
 * The React scope of an environment injector (e.g. a route's `providers`), created by
 * `provideReactScope()`. Mounts lazily into its parent environment scope (or the root) when the
 * first bridge renders into it; unmounts when the injector is destroyed.
 *
 * @internal
 */
@Injectable()
export class ReactEnvironmentScope {
  private readonly registry = new PortalRegistry<PortalEntry>();
  private readonly parent: { add(entry: PortalEntry): () => void } =
    inject(ReactEnvironmentScope, { skipSelf: true, optional: true }) ?? inject(ReactRootRenderer);
  private readonly injector = inject(EnvironmentInjector);
  private readonly definitions = inject(REACT_SCOPE_PROVIDERS).flat();
  private unmount?: () => void;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.unmount?.();
    });
  }

  /** Renders `entry` inside this scope's providers. */
  add(entry: PortalEntry): () => void {
    if (this.destroyed) {
      return () => undefined;
    }
    this.unmount ??= this.parent.add({
      key: `nri-environment-scope-${nextKey++}`,
      node: createElement(
        InjectorContext,
        { value: this.injector },
        createElement(ProvidersOutlet, {
          providers: signal(resolveReactProviders(this.definitions, this.injector)),
          registry: this.registry,
        }),
      ),
    });
    return this.registry.add(entry);
  }
}
