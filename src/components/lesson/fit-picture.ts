"use client";

import { useLayoutEffect } from "react";
import type { RefObject } from "react";

/** Wide screens show the picture beside the exercise, sized by the screen's height (CSS). */
const NARROW = "(max-width: 63.99rem)";

/** Sets the picture box's height (null: back to the CSS's), eased from the one before or not. */
function size(el: HTMLElement, height: number | null, ease: boolean) {
  el.style.transition = ease ? "height 250ms ease" : "";
  el.style.height = height === null ? "" : `${height}px`;
}

/**
 * Narrow screens: the picture above an exercise takes the room the exercise leaves, so the
 * step has no empty bands above and below it. It's as tall as the screen allows once the
 * header, the exercise and the footer are in, up to the column's full width (its `ratio`,
 * height to width), and no less than a quarter of the screen (a long exercise then scrolls,
 * as before). When that room changes (the answer's panel slides up, the keyboard opens),
 * the picture eases to its new size rather than jumping.
 *
 * `stage`: the step's area between header and footer (a child of the lesson's column, whose
 * minimum height is the screen's); `box`: the picture's box, a child of the step's content.
 */
export function useFitPicture(
  stage: RefObject<HTMLElement | null>,
  box: RefObject<HTMLElement | null>,
  ratio: number | null,
) {
  useLayoutEffect(() => {
    const outer = stage.current;
    const el = box.current;
    const column = outer?.parentElement;
    const content = el?.parentElement;
    if (!outer || !el || !column || !content || !ratio) return;
    const narrow = window.matchMedia(NARROW);
    let target = 0;
    const fit = () => {
      if (!narrow.matches || el.offsetParent === null) {
        target = 0;
        size(el, null, false);
        return;
      }
      const screen = parseFloat(getComputedStyle(column).minHeight) || window.innerHeight;
      const style = getComputedStyle(outer);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      // Everything around the picture, which its own size doesn't change.
      const around = column.offsetHeight - outer.offsetHeight + padding + (content.offsetHeight - el.offsetHeight);
      const height = Math.round(Math.max(screen * 0.24, Math.min(el.clientWidth * ratio, screen - around)));
      if (Math.abs(height - target) < 2) return;
      size(el, height, target > 0);
      target = height;
    };
    fit();
    // The header, the step and the footer (whose answer panel takes room from the step
    // without changing the column's height), and the exercise beside the picture.
    const observer = new ResizeObserver(fit);
    for (const part of [column, ...column.children, ...content.children]) if (part !== el) observer.observe(part);
    narrow.addEventListener("change", fit);
    return () => {
      observer.disconnect();
      narrow.removeEventListener("change", fit);
    };
  }, [stage, box, ratio]);
}
