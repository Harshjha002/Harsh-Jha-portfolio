"use client";

import * as m from "motion/react-m";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

/*
 * Project panels. On wide screens each one stays put (position: sticky) while
 * the next slides over it. The page scrolls normally throughout.
 *
 * A panel taller than the screen must reach its very bottom before it is
 * covered, so it sticks at min(under the header, screen height - its height).
 * That is measured live. Until it has been measured, and on small screens or
 * with reduced motion, panels simply follow one another.
 */

const SLIDE = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

const panelsIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(":scope > [data-panel]")];
const headerSpace = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
const topOf = (el: HTMLElement) => el.getBoundingClientRect().top;
const stickAt = (panel: HTMLElement) => parseFloat(panel.style.top);

/** Where the panel would be if it did not stick. */
function flowTop(root: HTMLElement, panel: HTMLElement) {
  let top = topOf(root);
  for (const other of panelsIn(root)) {
    if (other === panel) break;
    top += other.getBoundingClientRect().height;
  }
  return top;
}

function measure(root: HTMLElement) {
  const slides = window.matchMedia(SLIDE).matches;
  const header = headerSpace();
  for (const panel of panelsIn(root)) {
    panel.toggleAttribute("data-slides", slides);
    panel.style.top = slides
      ? `${Math.floor(Math.min(header, window.innerHeight - panel.getBoundingClientRect().height))}px`
      : "";
  }
}

/** Scrolls so the panel sits at the given top, no longer covered. */
function moveTo(root: HTMLElement, panel: HTMLElement, top: number) {
  const delta = flowTop(root, panel) - top;
  if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: "instant" });
}

type Resize = (inside: HTMLElement, update: () => void) => void;
const ResizeContext = createContext<Resize>((_, update) => update());

export function Panels({ id, children }: { id: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const update = () => measure(el);
    const observer = new ResizeObserver(update);
    panelsIn(el).forEach((panel) => observer.observe(panel));
    const media = window.matchMedia(SLIDE);
    window.addEventListener("resize", update);
    media.addEventListener("change", update);

    // Keyboard focus must not land on something that is covered.
    const uncover = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const panel = target.closest<HTMLElement>("[data-panel]");
      if (!panel?.hasAttribute("data-slides") || !target.matches(":focus-visible")) return;
      const box = target.getBoundingClientRect();
      const all = panelsIn(el);
      const next = all[all.indexOf(panel) + 1];
      const header = headerSpace();
      if (box.top >= header && (!next || box.bottom <= topOf(next))) return;
      const inside = box.top - topOf(panel);
      moveTo(el, panel, Math.max(stickAt(panel), header + 24 - inside));
    };
    el.addEventListener("focusin", uncover);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      media.removeEventListener("change", update);
      el.removeEventListener("focusin", uncover);
    };
  }, []);

  /** Changes a panel's height without moving what the visitor is looking at. */
  const resize = useMemo<Resize>(
    () => (inside, update) => {
      const panel = inside.closest<HTMLElement>("[data-panel]");
      if (!root.current || !panel) return update();
      const before = topOf(panel);
      flushSync(update);
      measure(root.current);
      if (panel.hasAttribute("data-slides")) moveTo(root.current, panel, Math.max(before, stickAt(panel)));
    },
    [],
  );

  return (
    <ResizeContext.Provider value={resize}>
      {/* The anchor lives here because a sticky panel can already count as "in view". */}
      <div ref={root} id={id} className="[overflow-anchor:none]">
        {children}
      </div>
    </ResizeContext.Provider>
  );
}

/** One project. The top edge and lighter surface make the slide easy to see. */
export function Panel({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section
      id={id}
      data-panel
      aria-labelledby={label}
      className="relative border-t border-edge bg-panel py-12 data-slides:sticky lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center lg:py-10"
    >
      {children}
    </section>
  );
}

/** Stack, links and the button that opens the details below them. */
export function PanelFoot({ stack, links, children }: { stack: string[]; links: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const resize = useContext(ResizeContext);
  const id = useId();

  return (
    <div className="mt-8 border-t border-line pt-5">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="font-mono text-muted lg:mr-auto">
          <span className="sr-only">Stack: </span>
          {stack.join(" · ")}
        </p>
        {links}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={(e) => resize(e.currentTarget, () => setOpen(!open))}
          className="inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-[4px] border border-ink px-5 font-medium transition-colors hover:bg-ink hover:text-paper"
        >
          How it works
          <span aria-hidden="true" className={`transition-transform ${open ? "rotate-45" : ""}`}>
            +
          </span>
        </button>
      </div>
      <m.div id={id} hidden={!open} initial={false} animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}>
        {children}
      </m.div>
    </div>
  );
}
