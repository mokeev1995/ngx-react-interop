import type { ɵServerRenderState as ServerRenderState } from 'ngx-react-interop/react';
import { detach, moveChildren, unwrap } from './dom';

const SSR_HOST_ATTRIBUTE = 'data-nri-ssr';
const HEAD_LINK_RELS = ['stylesheet', 'preload', 'modulepreload', 'preconnect'];

declare const ngDevMode: boolean | undefined;
const isDev = () => typeof ngDevMode === 'undefined' || !!ngDevMode;

/**
 * Turns the HTML React rendered (in `scratch`) into the final document (ADR 0013), in this order:
 *
 * 1. parked Angular content moves into its `children` positions, then nodes of Angular views into
 *    theirs;
 * 2. markers, deepest first, move their content into their host (a bridge host) or dissolve (a
 *    scope host: its provider DOM is dropped in step 3);
 * 3. what is left at the root: `style` and `link` go to `<head>` once, everything else is dropped.
 *
 * Only `appendChild`/`insertBefore`/`removeChild` are used, so it runs on the server DOM.
 */
export function stitchServerMarkup(
  scratch: Element,
  state: ServerRenderState,
  document: Document,
): void {
  fillPositions(scratch, '[data-nri-content-id]', 'data-nri-content-id', state.contents);
  fillPositions(scratch, '[data-nri-view-id]', 'data-nri-view-id', state.views);

  // Reverse document order: a nested marker is handled before its parent, and its host already
  // lies inside the parent's markup (step 1).
  const markers = Array.from(scratch.querySelectorAll('nri-ssr-portal')).reverse();
  for (const marker of markers) {
    const key = marker.getAttribute('data-nri-key') ?? '';
    const container = state.containers.get(key);
    if (!container) {
      if (isDev()) {
        console.warn(`ngx-react-interop: server markup for "${key}" has no host; it is dropped.`);
      }
      detach(marker);
    } else if (container.hasAttribute(SSR_HOST_ATTRIBUTE)) {
      moveChildren(marker, container);
      detach(marker);
    } else {
      unwrap(marker);
    }
  }

  hoistHeadElements(scratch, document);
}

function fillPositions(
  scratch: Element,
  selector: string,
  attribute: string,
  sources: ReadonlyMap<string, Node>,
): void {
  for (const target of Array.from(scratch.querySelectorAll(selector))) {
    const source = sources.get(target.getAttribute(attribute) ?? '');
    if (source) {
      moveChildren(source, target, target.firstChild);
    }
  }
}

function hoistHeadElements(scratch: Element, document: Document): void {
  const seen = new Set<string>();
  for (const element of Array.from(document.head.querySelectorAll('style, link'))) {
    seen.add(headKey(element));
  }
  for (const element of Array.from(scratch.querySelectorAll('style, link, title, meta'))) {
    const tag = element.tagName.toLowerCase();
    if (tag === 'title' || tag === 'meta') {
      if (isDev()) {
        console.warn(
          'ngx-react-interop: <title>/<meta> rendered by React is ignored on the server; use Angular Title/Meta.',
        );
      }
    } else if (tag === 'style' || HEAD_LINK_RELS.includes(element.getAttribute('rel') ?? '')) {
      const key = headKey(element);
      if (!seen.has(key)) {
        seen.add(key);
        document.head.appendChild(element);
      }
    }
  }
  while (scratch.firstChild) {
    scratch.removeChild(scratch.firstChild);
  }
}

function headKey(element: Element): string {
  const tag = element.tagName.toLowerCase();
  return tag === 'link'
    ? `link:${element.getAttribute('rel')}:${element.getAttribute('href')}`
    : `style:${element.getAttribute('data-emotion') ?? ''}:${element.textContent}`;
}
