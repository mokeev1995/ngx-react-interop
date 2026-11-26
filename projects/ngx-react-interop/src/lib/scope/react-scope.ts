import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  ɵInjectorContext as InjectorContext,
  ɵPortalRegistry as PortalRegistry,
  ɵReactScopes as ReactScopes,
  type ɵPortalEntry as PortalEntry,
} from 'ngx-react-interop/react';
import { createElement } from 'react';
import { createPortal } from 'react-dom';
import { ProvidersOutlet } from '../root/providers-outlet';
import { resolveReactProviders, type ReactProviderDefinition } from '../root/react-provider';
import { injectParentScope } from './portal-host';

let nextKey = 0;

/**
 * Adds React providers for the bridges inside it, like nesting providers around part of a React
 * tree. Scopes nest in each other, in route scopes and in the root providers.
 *
 * Factory props run in this element's injection context and react to signals; a new `providers`
 * array re-renders the subtree. DOM rendered by providers themselves is placed in this element.
 *
 * @example
 * ```html
 * <react-scope [providers]="darkTheme">
 *   <mui-button>Dark button</mui-button>
 * </react-scope>
 * ```
 * ```ts
 * protected readonly darkTheme = [
 *   reactProvider(ThemeProvider, { theme: createTheme({ palette: { mode: 'dark' } }) }),
 * ];
 * ```
 */
@Component({
  selector: 'react-scope',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReactScope {
  /** React providers for the content, outermost first (see `reactProvider`). */
  readonly providers = input<readonly ReactProviderDefinition[]>([]);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const injector = inject(Injector);
    const parentOf = injectParentScope();
    const registry = new PortalRegistry<PortalEntry>();
    const resolved = computed(() => resolveReactProviders(this.providers(), injector));
    const disposers = [inject(ReactScopes).register(host, registry)];

    afterNextRender(() => {
      const node = createElement(
        InjectorContext,
        { value: injector },
        createElement(ProvidersOutlet, { providers: resolved, registry }),
      );
      disposers.push(
        parentOf(host).add({ key: `nri-scope-${nextKey++}`, node: createPortal(node, host) }),
      );
    });
    inject(DestroyRef).onDestroy(() => disposers.forEach((dispose) => dispose()));
  }
}
