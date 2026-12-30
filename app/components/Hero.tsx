"use client";

import * as m from "motion/react-m";
import { useEffect, useRef, type PointerEvent } from "react";
import { profile } from "@/lib/profile";
import { useSide, type Side } from "./SideProvider";
import { buttonStyles, ExternalLink } from "./ui";
import { useLens } from "./useLens";

const lensRadius = (width: number) => Math.min(280, Math.max(110, width * 0.17));
/** A tap leaves the circle open for a moment, long enough to read. */
const TAP_OPEN_MS = 1600;

/** The hero for one side. Drawn twice: the page, and the window on top of it. */
function Face({ side, copy = false }: { side: Side; copy?: boolean }) {
  const { hero, twoSides, links, role, resume } = profile;
  const Heading = copy ? "p" : "h1";
  const other = side === "other";
  const [before, after] = twoSides.hero.other.split(twoSides.hero.changed);

  return (
    <div className="mx-auto flex h-full w-full max-w-[1240px] flex-col justify-between gap-8 px-5 pb-8 pt-6 sm:px-8 sm:pb-10 lg:pt-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted">{role}</p>
        <Heading id={copy ? undefined : "hero-heading"} className="hero-type mt-4 font-heading font-semibold">
          {other ? (
            <>
              {before}
              <span className="underline decoration-[0.06em] underline-offset-[0.1em]">{twoSides.hero.changed}</span>
              {after}
            </>
          ) : (
            twoSides.hero.seen
          )}
        </Heading>
      </div>

      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-12">
        <p className="min-h-[5.1em] max-w-[58ch] text-lg leading-relaxed text-muted sm:min-h-0">
          {other ? twoSides.hero.otherText : hero.text}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex gap-3">
            <a href="#work" className={buttonStyles.primary}>
              See my work
            </a>
            <a href={resume} className={buttonStyles.secondary}>
              Resume<span className="sr-only"> (PDF)</span>
            </a>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Profiles">
            {[links.github, links.linkedin, links.leetcode].map((link) => (
              <li key={link.href}>
                <ExternalLink href={link.href}>{link.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { side, markFound } = useSide();
  const { clipPath, controls, still } = useLens();
  const section = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const closing = useRef(0);

  // Once, on load: the window passes over the headline by itself to show it is there.
  useEffect(() => {
    if (still) return;
    const timers: number[] = [];
    const at = (ms: number, run: (box: DOMRect) => void) =>
      timers.push(
        window.setTimeout(() => {
          const box = section.current?.getBoundingClientRect();
          // Only while the headline is on screen.
          if (touched.current || !box) return;
          if (box.bottom > window.innerHeight * 0.4) run(box);
          else controls.size(0);
        }, ms),
      );
    at(900, (box) => {
      controls.place(box.width * 0.04, box.height * 0.2);
      controls.size(lensRadius(box.width));
    });
    at(1250, (box) => controls.follow(box.width * 0.24, box.height * 0.2));
    at(1950, (box) => controls.follow(box.width * 0.42, box.height * 0.34));
    at(2900, () => controls.size(0));
    return () => timers.forEach(clearTimeout);
  }, [still, controls]);

  function move(e: PointerEvent<HTMLElement>) {
    touched.current = true;
    clearTimeout(closing.current);
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    if (controls.isClosed()) controls.place(px, py);
    else controls.follow(px, py);
    controls.size(lensRadius(box.width));
    markFound("hero");
  }

  const close = () => controls.size(0);
  const closeSoon = () => {
    clearTimeout(closing.current);
    closing.current = window.setTimeout(close, TAP_OPEN_MS);
  };
  useEffect(() => () => clearTimeout(closing.current), []);

  return (
    <section
      ref={section}
      aria-labelledby="hero-heading"
      onPointerMove={move}
      onPointerDown={(e) => e.pointerType !== "mouse" && move(e)}
      onPointerLeave={(e) => (e.pointerType === "mouse" ? close() : closeSoon())}
      onPointerUp={(e) => e.pointerType !== "mouse" && closeSoon()}
      onPointerCancel={close}
      className="relative grid min-h-[calc(100svh-4.5rem)] touch-pan-y overflow-hidden"
    >
      <Face side={side} />
      <m.div aria-hidden="true" inert style={{ clipPath }} className="flip pointer-events-none absolute inset-0 grid">
        <Face side={side === "seen" ? "other" : "seen"} copy />
      </m.div>
    </section>
  );
}
