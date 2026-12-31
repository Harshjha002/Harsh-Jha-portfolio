"use client";

import * as m from "motion/react-m";
import { useSpring } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { spring } from "@/lib/motion";
import { profile } from "@/lib/profile";
import { tidy } from "@/lib/text";
import { useSide, type Side } from "./SideProvider";
import { buttonStyles, ExternalLink } from "./ui";
import { useLens } from "./useLens";

const lensRadius = (width: number) => Math.min(280, Math.max(110, width * 0.17));
/** A tap leaves the circle open for a moment, long enough to read. */
const TAP_OPEN_MS = 1600;

type Phrase = 0 | 1; // the start of the headline, and the small text

/** The hidden words, with the ones that matter underlined. */
function Marked({ text }: { text: string }) {
  const { underlined } = profile.twoSides.hero;
  return text.split(/([ \n,])/).map((word, i) =>
    (underlined as readonly string[]).includes(word) ? (
      <span key={i} className="underline decoration-[0.06em] underline-offset-[0.1em] [text-decoration-skip-ink:none]">
        {word}
      </span>
    ) : (
      word
    ),
  );
}

/** Two texts in one place. It is as large as the larger one, so nothing moves. */
function Swap({ shown, spare }: { shown: ReactNode; spare: ReactNode }) {
  return (
    <span className="grid w-fit *:[grid-area:1/1]">
      <span>{shown}</span>
      <span aria-hidden="true" className="invisible">
        {spare}
      </span>
    </span>
  );
}

/**
 * The hero. Drawn twice: the page, and the window on top of it. In the window,
 * only the phrase it rests on is turned over. The rest says the same as the
 * page, so its edge never cuts through two different words.
 */
function Face({ side, turned }: { side: Side; turned?: Phrase | null }) {
  const { hero, twoSides, links, role, resume } = profile;
  const copy = turned !== undefined;
  const Heading = copy ? "p" : "h1";
  const hiddenAt = (phrase: Phrase) => (side === "other") !== (turned === phrase);
  const start = [twoSides.hero.seen, <Marked key="other" text={twoSides.hero.other} />];
  const hiddenStart = hiddenAt(0);

  return (
    <div className="mx-auto flex h-full w-full max-w-[1240px] flex-col justify-between gap-10 px-5 pb-10 pt-6 sm:px-8 sm:pb-10 lg:pt-8">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted">{role}</p>
        <Heading id={copy ? undefined : "hero-heading"} className="hero-type mt-4 [--fit:7.85] font-heading font-semibold">
          <span data-phrase={0} className="block w-fit">
            {copy ? <Swap shown={start[hiddenStart ? 1 : 0]} spare={start[hiddenStart ? 0 : 1]} /> : start[hiddenStart ? 1 : 0]}
            {copy ? null : " "}
          </span>
          <span className="block">{twoSides.hero.rest}</span>
        </Heading>
      </div>

      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-12">
        <p data-phrase={1} className="max-w-[58ch] text-lg leading-relaxed text-muted">
          <Swap
            shown={tidy(hiddenAt(1) ? twoSides.hero.otherText : hero.text)}
            spare={tidy(hiddenAt(1) ? hero.text : twoSides.hero.otherText)}
          />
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
type Rest = Point & { radius: number; distance: (point: Point) => number };

export default function Hero() {
  const { side, markFound } = useSide();
  const { clipPath, controls, still } = useLens();
  const section = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const closing = useRef(0);
  const pointer = useRef<Point | null>(null);
  const pulled = useRef(false);
  /** The phrase that is turned over in the circle, if it is on one. */
  const [turned, setTurned] = useState<Phrase | null>(0);
  const restingOn = useRef<Phrase>(0);
  /** 0: the circle follows the pointer. 1: it rests on the hidden words. */
  const pull = useSpring(0, spring.pull);

  // Measured once per phrase, not on every move. A resize or a new font clears it.
  const rests = useRef<Partial<Record<Phrase, Rest>>>({});
  useEffect(() => {
    const observer = new ResizeObserver(() => (rests.current = {}));
    section.current!.querySelectorAll("[data-phrase]").forEach((phrase) => observer.observe(phrase));
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  /** Where the circle covers all of a phrase, on both sides. */
  const findRest = useCallback((phrase: Phrase): Rest | null => {
    const known = rests.current[phrase];
    if (known) return known;
    const box = section.current?.getBoundingClientRect();
    const words = [...(section.current?.querySelectorAll(`[data-phrase="${phrase}"]`) ?? [])];
    if (!box || words.length < 2) return null;
    const rects = words.map((word) => word.getBoundingClientRect());
    const left = Math.min(...rects.map((r) => r.left)) - box.left;
    const right = Math.max(...rects.map((r) => r.right)) - box.left;
    const top = Math.min(...rects.map((r) => r.top)) - box.top;
    const bottom = Math.max(...rects.map((r) => r.bottom)) - box.top;
    return (rests.current[phrase] = {
      x: (left + right) / 2,
      y: (top + bottom) / 2,
      radius: Math.hypot(right - left, bottom - top) / 2 + 6,
      distance: (point) =>
        Math.hypot(
          Math.max(left - point.x, 0, point.x - right),
          Math.max(top - point.y, 0, point.y - bottom),
        ),
    });
  }, []);

  /** Puts the circle between the pointer and the phrase, as far as it is pulled. */
  const aim = useCallback(
    (jump = false) => {
      const at = pointer.current;
      const rest = findRest(restingOn.current);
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
          const rest = findRest(0);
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
    const nearest = ([0, 1] as const)
      .map((phrase) => ({ phrase, distance: findRest(phrase)?.distance(at) ?? Infinity }))
      .reduce((a, b) => (b.distance < a.distance ? b : a));
    pulled.current = nearest.distance < margin;
    if (pulled.current) restingOn.current = nearest.phrase;
    setTurned(pulled.current ? nearest.phrase : null);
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
        <Face side={side} turned={turned} />
      </m.div>
    </section>
  );
}
