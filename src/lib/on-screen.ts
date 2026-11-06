// Next keeps pages visited earlier in the document, hidden (display: none), so Back shows them
// at once; a page left that way still holds its elements and ids. Code that looks elements up
// across the document (not through a ref) asks here, for the ones on the page shown.

/** The elements matching `selector` that are laid out: not inside a hidden page, nor hidden themselves. */
export function onScreen<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return [...root.querySelectorAll<T>(selector)].filter((el) => el.getClientRects().length > 0);
}

/** The first of `onScreen`'s, or null. */
export function firstOnScreen<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T | null {
  return onScreen<T>(selector, root)[0] ?? null;
}

/** An element by its id, on the page shown (ids repeat across the pages Next keeps). */
export function byIdOnScreen<T extends Element = HTMLElement>(id: string): T | null {
  return firstOnScreen<T>(`[id="${CSS.escape(id)}"]`);
}
