"use client";

import * as m from "motion/react-m";
import { useSpring } from "motion/react";
import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import { spring } from "@/lib/motion";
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
  const { seen, other: hidden, changed, replaces } = twoSides.hero;
  const [before, rest] = (other ? hidden : seen).split(other ? changed : replaces);
  const [lineEnd, ...after] = rest.split("\n");
  const phrase = (
    <span data-phrase className="underline decoration-[0.06em] underline-offset-[0.1em]">
      {changed}
    </span>
  );

  return (
    <div className="mx-auto flex h-full w-full max-w-[1240px] flex-col justify-between gap-10 px-5 pb-10 pt-6 sm:px-8 sm:pb-10 lg:pt-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted">{role}</p>
        <Heading id={copy ? undefined : "hero-heading"} className="hero-type mt-4 font-heading font-semibold">
          {before}
          <span data-line>
            {!other ? (
              <span data-replaced>{replaces}</span>
            ) : copy ? (
              // Takes the width of the word it replaces, so the rest of the line
              // stays exactly where it is and no two words ever mix.
              <span className="relative">
                <span className="invisible">{replaces}</span>
                <span className="absolute left-0 whitespace-nowrap">{phrase}</span>
              </span>
            ) : (
              phrase
            )}
            {lineEnd}
          </span>
          {`\n${after.join("\n")}`}
        </Heading>
      </div>

      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-12">
        <p className="max-w-[58ch] text-lg leading-relaxed text-muted">
          {/* With the page turned over, the resting circle reaches this text. Keeping it
              the same in the circle means no two sentences mix. */}
          {other || copy ? twoSides.hero.otherText : hero.text}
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

type Point = { x: number; y: number };
type Rest = Point & { radius: number; near: (point: Point, margin: number) => boolean };

export default function Hero() {
  const { side, markFound } = useSide();
  const { clipPath, controls, still } = useLens();
  const section = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const closing = useRef(0);
  const pointer = useRef<Point | null>(null);
  const pulled = useRef(false);
  /** 0: the circle follows the pointer. 1: it rests on the hidden words. */
  const pull = useSpring(0, spring.pull);

  /**
   * Where the circle covers "with AI" and all of the word it replaces. With the
   * page turned over, it covers the whole line instead: the words after it don't
   * line up there, and a cut through them would mix two words.
   */
  const findRest = useCallback((): Rest | null => {
    const box = section.current?.getBoundingClientRect();
    const words = [...(section.current?.querySelectorAll(side === "other" ? "[data-line]" : "[data-phrase], [data-replaced]") ?? [])];
    if (!box || words.length < 2) return null;
    const rects = words.map((word) => word.getBoundingClientRect());
    const left = Math.min(...rects.map((r) => r.left)) - box.left;
    const right = Math.max(...rects.map((r) => r.right)) - box.left;
    const top = Math.min(...rects.map((r) => r.top)) - box.top;
    const bottom = Math.max(...rects.map((r) => r.bottom)) - box.top;
    return {
      x: (left + right) / 2,
      y: (top + bottom) / 2,
      radius: Math.hypot(right - left, bottom - top) / 2 + 6,
      near: (point, margin) =>
        point.x > left - margin && point.x < right + margin && point.y > top - margin && point.y < bottom + margin,
    };
  }, [side]);

  /** Puts the circle between the pointer and the hidden words, as far as it is pulled. */
  const aim = useCallback(
    (jump = false) => {
      const at = pointer.current;
      const rest = findRest();
      if (!at || !rest || !section.current) return;
      const mix = (from: number, to: number) => from + (to - from) * pull.get();
      const x = mix(at.x, rest.x);
      const y = mix(at.y, rest.y);
      if (jump) controls.place(x, y);
      else controls.follow(x, y);
      controls.size(mix(lensRadius(section.current.offsetWidth), rest.radius));
    },
    [controls, findRest, pull],
  );
  useEffect(() => pull.on("change", () => aim()), [pull, aim]);

  // Once, on load: the circle passes over the headline by itself to show it is there.
  useEffect(() => {
    if (still) return;
    const timers: number[] = [];
    const at = (delay: number, run: (rest: Rest) => void) =>
      timers.push(
        window.setTimeout(() => {
          const rest = findRest();
          if (touched.current || !rest) return;
          // Only while the headline is on screen.
          if (section.current!.getBoundingClientRect().bottom > window.innerHeight * 0.4) run(rest);
          else controls.size(0);
        }, delay),
      );
    at(900, (rest) => {
      controls.place(rest.x - rest.radius * 0.8, rest.y - rest.radius * 0.4);
      controls.size(rest.radius);
    });
    at(1250, (rest) => controls.follow(rest.x, rest.y));
    at(3000, () => controls.size(0));
    return () => timers.forEach(clearTimeout);
  }, [still, controls, findRest]);

  function move(e: PointerEvent<HTMLElement>) {
    touched.current = true;
    clearTimeout(closing.current);
    const box = e.currentTarget.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    pointer.current = at;
    // Letting go takes a little more distance than being caught, so it never flickers.
    const margin = lensRadius(box.width) * (pulled.current ? 0.3 : 0.12);
    pulled.current = findRest()?.near(at, margin) ?? false;
    const opening = controls.isClosed();
    if (opening || still) pull.jump(pulled.current ? 1 : 0);
    else pull.set(pulled.current ? 1 : 0);
    aim(opening);
    markFound("hero");
  }

  const close = () => {
    pointer.current = null;
    pulled.current = false;
    controls.size(0);
  };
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
      className="relative grid touch-pan-y lg:min-h-[calc(100svh-4.5rem)] overflow-hidden"
    >
      <Face side={side} />
      <m.div aria-hidden="true" inert style={{ clipPath }} className="flip pointer-events-none absolute inset-0 grid">
        <Face side={side === "seen" ? "other" : "seen"} copy />
      </m.div>
    </section>
  );
}
