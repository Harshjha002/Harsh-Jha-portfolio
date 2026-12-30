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
 * That is measured live. It then holds still for a short stretch of scrolling,
 * so its last lines and buttons are never covered at once. Until it has been measured, and on small screens or
 * with reduced motion, panels simply follow one another.
 */

const SLIDE = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

const panelsIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(":scope > [data-panel]")];
/** How far you scroll, as a share of the screen, before the next panel starts to cover this one. */
const HOLD = 0.25;

const headerSpace = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
const topOf = (el: HTMLElement) => el.getBoundingClientRect().top;
const stickAt = (panel: HTMLElement) => parseFloat(panel.style.top);

/** Where the panel would be if it did not stick. */
function flowTop(root: HTMLElement, panel: HTMLElement) {
  let top = topOf(root);
  for (const other of panelsIn(root)) {
    if (other === panel) break;
    top += other.offsetHeight + (parseFloat(other.style.marginBottom) || 0);
  }
  return top;
}

/**
 * As a panel is covered, its surface shrinks a little and darkens. Only
 * transform and opacity change, and only on the surface inside the section,
 * so every measurement here stays true.
 */
function recede(root: HTMLElement) {
  const panels = panelsIn(root);
  const header = headerSpace();
  panels.forEach((panel, i) => {
    const surface = panel.firstElementChild as HTMLElement;
    const shade = surface.lastElementChild as HTMLElement;
    const next = panels[i + 1];
    const space = window.innerHeight - header;
    const covered =
      next && panel.hasAttribute("data-slides")
        ? Math.min(1, Math.max(0, (window.innerHeight - topOf(next)) / space))
        : 0;
    surface.style.transform = covered ? `scale(${1 - 0.05 * covered})` : "";
    surface.style.transformOrigin = `50% ${header + space / 2 - topOf(panel)}px`;
    surface.style.willChange = covered > 0 && covered < 1 ? "transform" : "";
    shade.style.opacity = String(0.65 * covered);
  });
}

function measure(root: HTMLElement) {
  const slides = window.matchMedia(SLIDE).matches;
  const header = headerSpace();
  const panels = panelsIn(root);
  for (const panel of panels) {
    const last = panel === panels[panels.length - 1];
    panel.style.marginBottom = slides && !last ? `${Math.round(window.innerHeight * HOLD)}px` : "";
    panel.toggleAttribute("data-slides", slides);
    panel.style.top = slides
      ? `${Math.floor(Math.min(header, window.innerHeight - panel.getBoundingClientRect().height))}px`
      : "";
  }
  recede(root);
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
    let frame = 0;
    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          recede(el);
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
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
      recede(el);
    };
    el.addEventListener("focusin", uncover);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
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

/** One project. Each arriving panel has a lighter surface than the page behind it. */
export function Panel({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section
      id={id}
      data-panel
      aria-labelledby={label}
      className="relative bg-paper data-slides:sticky [&+&]:[--panel:var(--panel-next)] lg:grid lg:min-h-[calc(100svh-4.5rem)]"
    >
      <div className="relative flex flex-col overflow-x-clip border-t border-edge bg-panel py-12 lg:justify-center lg:py-10 short:justify-start short:py-4">
        {children}
        <div data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0c0b0b] opacity-0" />
      </div>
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
