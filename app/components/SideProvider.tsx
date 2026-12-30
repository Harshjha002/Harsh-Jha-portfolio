"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cssEase, ease, ms, prefersReducedMotion, s } from "@/lib/motion";

export type Side = "seen" | "other";
export type Hidden = "hero" | "work" | "ai" | "contact";
export const HIDDEN_TOTAL = 4;

type SideState = {
  side: Side;
  found: ReadonlySet<Hidden>;
  markFound: (id: Hidden) => void;
  /** Turns the whole page over, spreading from the given point. */
  switchSide: (x: number, y: number) => void;
};

const SideContext = createContext<SideState | null>(null);

export function useSide() {
  const value = useContext(SideContext);
  if (!value) throw new Error("useSide must be used inside SideProvider");
  return value;
}

export default function SideProvider({ children }: { children: ReactNode }) {
  const [side, setSide] = useState<Side>("seen");
  const [found, setFound] = useState<ReadonlySet<Hidden>>(() => new Set());

  const markFound = useCallback((id: Hidden) => {
    setFound((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  const switchSide = useCallback(
    (x: number, y: number) => {
      const next: Side = side === "seen" ? "other" : "seen";
      const root = document.documentElement;
      const apply = () => {
        root.dataset.side = next;
        flushSync(() => setSide(next));
        // Match the browser bar to the page.
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
        // The whole page shows its hidden side, so the headline has been seen too.
        if (next === "other") markFound("hero");
      };

      if (prefersReducedMotion() || !document.startViewTransition) {
        apply();
        return;
      }

      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document
        .startViewTransition(apply)
        .ready.then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: ms.page, easing: cssEase.turn, pseudoElement: "::view-transition-new(root)" },
          );
        })
        // A second press skips the running transition. The new side is already applied.
        .catch(() => {});
    },
    [side, markFound],
  );

  const value = useMemo(() => ({ side, found, markFound, switchSide }), [side, found, markFound, switchSide]);

  return (
    <SideContext.Provider value={value}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration: s(ms.quick), ease: ease.move }}>{children}</MotionConfig>
      </LazyMotion>
    </SideContext.Provider>
  );
}
