import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ComponentType } from 'react';
import { bridgeReactComponent } from './inject-react-component';

/**
 * Renders any React component without writing a bridge class: for one-off usages and prototypes.
 * Props (callbacks included) are passed as one object and update in place; changing `component`
 * renders the new component. Content becomes `children`, `<ng-template reactSlot>` sets slot
 * props, and props contributed by directives on the element are merged in.
 *
 * Prefer a typed bridge (`injectReactComponent`) for components used in more than one place.
 *
 * @example
 * ```html
 * <react-component [component]="Chip" [props]="{ label: name(), onDelete: remove }" />
 * ```
 */
@Component({
  selector: 'react-component',
  template: '<ng-content />',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReactComponentHost {
  /** The React component to render. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly component = input.required<ComponentType<any>>();
  /** Props passed to the React component. */
  readonly props = input<object>({});

  /** The current props and the React ref of the rendered component. */
  readonly react = bridgeReactComponent(
    computed(() => this.component()),
    { exclude: ['component', 'props'], props: () => this.props() },
  );
}
