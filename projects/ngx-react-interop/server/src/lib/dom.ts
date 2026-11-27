/*
 * DOM helpers limited to what Angular's server DOM (domino) supports: it has no `append()`,
 * `prepend()` or `replaceWith()`, and its node lists are not iterable.
 */

/** Moves every child of `from` into `to`, before `before` (default: at the end), in order. */
export function moveChildren(from: Node, to: Node, before: Node | null = null): void {
  while (from.firstChild) {
    to.insertBefore(from.firstChild, before);
  }
}

/** Replaces `node` with its own children. */
export function unwrap(node: Node): void {
  const parent = node.parentNode;
  if (parent) {
    moveChildren(node, parent, node);
    parent.removeChild(node);
  }
}

/** Removes `node` from its parent, if any. */
export function detach(node: Node): void {
  node.parentNode?.removeChild(node);
}
