import type { EmbeddedViewRef, TemplateRef } from '@angular/core';
import { useLayoutEffect } from 'react';
import { useAngularView } from './use-angular-view';

/** Props of {@link AngularTemplate}. */
export interface AngularTemplateProps<C> {
  /** The Angular template (`TemplateRef`), e.g. from a `viewChild` or `contentChild` query. */
  readonly template: TemplateRef<C>;
  /** The template context: `$implicit` and named values for `let-` variables. */
  readonly context?: C;
}

/**
 * Renders an Angular `<ng-template>` inside React. The template keeps its Angular bindings and
 * signals live; a new `context` updates the view in place. Bridges inside the template render at
 * this position of the React tree, so they see the React context here.
 *
 * Typical use: a render prop of a React component that must also receive the component's props,
 * e.g. MUI `Autocomplete.renderOption`.
 *
 * @example
 * ```ts
 * readonly option = contentChild.required<TemplateRef<{ $implicit: Country }>>('option');
 * protected readonly react = injectReactComponent(Autocomplete, {
 *   props: () => ({
 *     renderOption: ({ key, ...props }, country) =>
 *       createElement('li', { key, ...props },
 *         createElement(AngularTemplate, { template: this.option(), context: { $implicit: country } })),
 *   }),
 * });
 * ```
 */
export function AngularTemplate<C>({ template, context }: AngularTemplateProps<C>) {
  const { element, getMount } = useAngularView(() => {
    const created = template.createEmbeddedView(context as C);
    return { view: created as EmbeddedViewRef<C>, nodes: created.rootNodes };
  }, [template]);

  useLayoutEffect(() => {
    const view = getMount()?.view;
    if (view && context !== undefined && view.context !== context) {
      view.context = context;
      view.detectChanges();
    }
  });

  return element;
}
