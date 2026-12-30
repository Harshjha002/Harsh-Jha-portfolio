import { prefersReducedMotion } from "./motion";

/**
 * On small screens the controls sit above their animation. This brings the
 * animation into view, gently, when a run starts. Wide screens show both.
 */
export function revealOnSmallScreens(first: HTMLElement, last: HTMLElement) {
  if (prefersReducedMotion() || window.matchMedia("(min-width: 64rem)").matches) return;
  const top = first.getBoundingClientRect().top;
  const bottom = last.getBoundingClientRect().bottom;
  const margin = 12;
  // Keep clear of the sticky header, using the same space as anchor links.
  const clear = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || margin;
  if (top >= clear && bottom <= window.innerHeight - margin) return;
  const fits = bottom - top + clear + margin <= window.innerHeight;
  const below = bottom > window.innerHeight - margin;
  window.scrollBy({ top: fits && below ? bottom - window.innerHeight + margin : top - clear, behavior: "smooth" });
}
