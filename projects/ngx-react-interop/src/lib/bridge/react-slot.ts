import {
  DestroyRef,
  ElementRef,
  Injectable,
  TemplateRef,
  computed,
  inject,
  input,
  Directive,
} from '@angular/core';
import { AngularTemplate, ɵReactScopes as ReactScopes } from 'ngx-react-interop/react';
import { createElement, type ReactNode } from 'react';
import { afterHostRender } from '../internal/after-host-render';
import { ReactPropsAggregators } from './contribute-react-props';

/**
 * Anchors of slot templates: not content, so they never become `children`.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class ReactSlotAnchors {
  private readonly anchors = new WeakSet<Node>();

  add(anchor: Node): void {
    this.anchors.add(anchor);
  }

  has(node: Node): boolean {
    return this.anchors.has(node);
  }
}

/**
 * Passes an `<ng-template>` to the bridged React component as a prop: a `ReactNode`
 * (`startIcon`, `action`, …) or, with `reactSlotParams`, a render prop whose arguments become the
 * template context (`$implicit` is the first argument; each name in `reactSlotParams` is available
 * as `let-x="name"`).
 *
 * Place it in the content of a bridge whose template has `<ng-content />` (it may be wrapped in
 * `@if`/`@for`). The template stays live: Angular bindings and signals inside it update in place,
 * and bridges inside it render at the slot's position in the React tree.
 *
 * @example
 * ```html
 * <mui-button>
 *   <ng-template reactSlot="startIcon"><app-icon name="save" /></ng-template>
 *   Save
 * </mui-button>
 *
 * <mui-slider [(value)]="volume">
 *   <ng-template reactSlot="valueLabelFormat" [reactSlotParams]="['value']" let-value>
 *     {{ value }} dB
 *   </ng-template>
 * </mui-slider>
 * ```
 */
@Directive({ selector: 'ng-template[reactSlot]' })
export class ReactSlot {
  /** The React prop to set. */
  readonly reactSlot = input.required<string>();
  /** Makes the prop a render prop; names the callback arguments for the template context. */
  readonly reactSlotParams = input<readonly string[]>();

  constructor() {
    const template = inject(TemplateRef);
    const anchor = inject<ElementRef<Comment>>(ElementRef).nativeElement;
    const scopes = inject(ReactScopes);
    const aggregators = inject(ReactPropsAggregators);
    inject(ReactSlotAnchors).add(anchor);

    const value = computed(() => slotValue(template, this.reactSlotParams()));
    const props = computed(() => ({ [this.reactSlot()]: value() }));
    let remove: (() => void) | undefined;

    afterHostRender(() => {
      const aggregator = aggregators.forScope(scopes.closest(anchor));
      if (!aggregator) {
        throw new Error(
          `reactSlot="${this.reactSlot()}" must be inside a bridge whose template has <ng-content />.`,
        );
      }
      remove = aggregator.add(props);
    });
    inject(DestroyRef).onDestroy(() => remove?.());
  }
}

function slotValue(
  template: TemplateRef<unknown>,
  params: readonly string[] | undefined,
): ReactNode | ((...args: unknown[]) => ReactNode) {
  if (!params) {
    return createElement(AngularTemplate, { template });
  }
  return (...args: unknown[]) => {
    const context: Record<string, unknown> = { $implicit: args[0] };
    params.forEach((name, index) => (context[name] = args[index]));
    return createElement(AngularTemplate, { template, context });
  };
}
