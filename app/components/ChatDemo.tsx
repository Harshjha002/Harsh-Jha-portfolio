"use client";

import { animate, useMotionValue, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { failure, providerName, providers, questions, sharedHistoryNote, type Message, type Provider } from "@/lib/chatDemo";
import { ease, ms, prefersReducedMotion, s, spring, wait } from "@/lib/motion";
import { revealOnSmallScreens } from "@/lib/reveal";
import { buttonStyles } from "./ui";

/*
 * A browser-only simulation of the chatbot, read from top to bottom: the
 * conversation, the path to the model, then the questions to ask.
 *
 * As in the transfer demo, every press is decided at once in a ref and the
 * animation only shows the result, so fast presses can't lose, double or
 * reorder messages.
 */

type Run = { id: number; failed: boolean; history: Message[] };
type Stage = "idle" | "lift" | "join" | "out" | "thinking" | "back" | "failed";

type Point = { x: number; y: number };
/** Measured places in the diagram, in its own pixels. */
type Places = { small: boolean; slot: Point; exit: Point; history: Point; models: Record<Provider, Point> };

/** On phones the pill gets a little smaller, to fit its place in the message. */
const SLOT_SCALE = 0.76;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** The wire leaves the message flat, crosses, and meets the model flat. */
function alongWire(from: Point, to: Point, t: number): Point {
  const middle = (from.x + to.x) / 2;
  const [a, b, c, d] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
  return { x: a * from.x + (b + c) * middle + d * to.x, y: (a + b) * from.y + (c + d) * to.y };
}

const label = (from: Message["from"]) => (from === "you" ? "You" : `${providerName[from]} · Prepared reply`);

export default function ChatDemo() {
  const name = useId();
  const [question, setQuestion] = useState(0);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [history, setHistory] = useState<Message[]>([]);
  const [stage, setStage] = useState<Stage>("idle");
  /** What the travelling pill says: the question on the way out, the model on the way back. */
  const [carried, setCarried] = useState("");
  /** The history lights up when it grows, and when it is the part that stays. */
  const [keeping, setKeeping] = useState(false);

  const book = useRef<Message[]>([]);
  const run = useRef<Run | null>(null);
  const runSeq = useRef(0);
  const previewed = useRef(false);
  const previewing = useRef(false);

  const sceneRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const modelRefs = useRef<Partial<Record<Provider, HTMLElement | null>>>({});
  const questionRefs = useRef<(HTMLElement | null)[]>([]);

  const [places, setPlaces] = useState<Places | null>(null);
  /** 0: Gemini. 1: Ollama. The wire and the solid fill both follow it. */
  const swing = useSpring(0, spring.swing);
  /** 0: on its button below. 1: in its place in the message. */
  const lift = useMotionValue(0);
  /** 0: at the message. 1: at the model. */
  const travel = useMotionValue(0);
  const liftFrom = useRef<Point>({ x: 0, y: 0 });
  const pillRef = useRef<HTMLDivElement>(null);
  const pillHalf = useRef(0);
  const returning = useRef(false);

  const target = (at: Places): Point => ({
    x: at.models.gemini.x,
    y: mix(at.models.gemini.y, at.models.ollama.y, swing.get()),
  });
  const wire = useTransform(() => {
    const turn = swing.get();
    if (!places) return "";
    const { exit, models } = places;
    const middle = (exit.x + models.gemini.x) / 2;
    const y = mix(models.gemini.y, models.ollama.y, turn);
    return `M${exit.x} ${exit.y} C${middle} ${exit.y} ${middle} ${y} ${models.gemini.x} ${y}`;
  });
  /** The solid side of the switch: a window that slides over an inverted copy. */
  const fill = useTransform(swing, (t) => {
    const at = clamp(t);
    return `inset(calc(${at} * (50% + var(--gap) / 2)) 0px calc(${1 - at} * (50% + var(--gap) / 2)) 0px round 4px)`;
  });
  const pillAt = (): Point => {
    // Read all three, so the pill follows any of them.
    const [up, along] = [lift.get(), travel.get()];
    swing.get();
    if (!places) return { x: 0, y: 0 };
    const { slot, exit, history: saved, models } = places;
    const inside = (x: number) => Math.max(x, pillHalf.current); // never past the left edge
    if (along === 0 && up < 1) {
      // On phones it goes to the left first, clear of the model boxes, then up.
      const [across, rise] = places.small ? [clamp(up * 2), clamp(up * 2 - 1)] : [up, up];
      return { x: inside(mix(liftFrom.current.x, slot.x, across)), y: mix(liftFrom.current.y, slot.y, rise) };
    }
    // Out of (or into) its place in the message first, then along the wire.
    const place = returning.current ? saved : slot;
    const share = (exit.x - place.x) / (models.gemini.x - place.x);
    if (along < share) {
      return { x: inside(mix(place.x, exit.x, along / share)), y: mix(place.y, exit.y, along / share) };
    }
    const at = alongWire(exit, target(places), (along - share) / (1 - share));
    return { x: inside(at.x), y: at.y };
  };
  const pillX = useTransform(() => pillAt().x);
  const pillY = useTransform(() => pillAt().y);
  // Near the model the pill gets smaller, as if the box takes it in.
  // On phones there is no room for words there: they shrink into the dot below.
  const small = places?.small ?? false;
  const crossing = useTransform(travel, small ? [0, 0.3, 1] : [0, 0.72, 1], small ? [1, 0.08, 0.08] : [1, 1, 0.35]);
  const pillScale = useTransform(() => crossing.get() * (small ? mix(1, SLOT_SCALE, clamp(lift.get() * 2)) : 1));
  const pillOpacity = useTransform(travel, small ? [0.2, 0.3, 1] : [0, 0.86, 1], small ? [1, 0, 0] : [1, 1, 0]);

  const status = stage === "failed" ? failure[provider] : sharedHistoryNote(provider, history);
  const moving = stage === "lift" || stage === "join" || stage === "out" || stage === "back";
  const joined = stage === "join" || stage === "out" || stage === "thinking";
  const last = history.length - 1;

  /** Snap the current run to its end state. */
  function finishCurrent() {
    const current = run.current;
    if (!current) return;
    run.current = null;
    stopPill();
    setStage(current.failed ? "failed" : "idle");
    if (!current.failed && current.history.length > history.length) setKeeping(!prefersReducedMotion());
    setHistory(current.history);
  }

  /** Stops it where it is. It hides with the stage, and starts fresh next time. */
  function stopPill() {
    lift.stop();
    travel.stop();
  }

  /** The question leaves its button, joins the message, and crosses to the model. */
  async function carry(index: number, alive: () => boolean) {
    const from = questionRefs.current[index]!.getBoundingClientRect();
    const diagram = diagramRef.current!.getBoundingClientRect();
    returning.current = false;
    liftFrom.current = {
      x: from.left + from.width / 2 - diagram.left,
      y: from.top + from.height / 2 - diagram.top,
    };
    lift.jump(0);
    travel.jump(0);
    setCarried(questions[index].text);
    setStage("lift");
    await animate(lift, 1, { duration: s(ms.settle), ease: ease.move });
    if (!alive()) return false;
    setStage("join");
    await wait(ms.quick * 2);
    if (!alive()) return false;
    setStage("out");
    await animate(travel, 1, { duration: s(ms.page), ease: ease.move });
    return alive();
  }

  async function play(next: Run, index: number, to: Provider) {
    run.current = next;
    const alive = () => run.current?.id === next.id;
    if (prefersReducedMotion() || !places) return finishCurrent();
    revealOnSmallScreens(sceneRef.current!, sceneRef.current!);

    if (!(await carry(index, alive))) return;
    setStage("thinking");
    await wait(ms.settle);
    if (!alive()) return;
    if (!next.failed) {
      returning.current = true;
      setCarried(providerName[to]);
      setStage("back");
      await animate(travel, 0, { duration: s(ms.settle), ease: ease.move });
      if (!alive()) return;
    }
    finishCurrent();
  }

  /**
   * One quiet look at what the panel does: a question goes to Gemini, then the
   * wire swings to Ollama and back. It adds nothing to the history.
   */
  async function preview() {
    if (previewed.current || prefersReducedMotion() || !places) return;
    previewed.current = true;
    const id = ++runSeq.current;
    const alive = () => runSeq.current === id;
    await wait(ms.settle);
    if (!alive()) return;
    previewing.current = true;
    if (!(await carry(question, alive))) return;
    setStage("idle");
    for (const next of ["ollama", "gemini"] as const) {
      await wait(ms.settle);
      if (!alive()) return;
      swing.set(next === "ollama" ? 1 : 0);
      await wait(ms.travel);
      if (!alive()) return;
    }
    stopPill();
    previewing.current = false;
  }

  /** The visitor has taken over, or left. The preview does not come back. */
  function stopPreview() {
    previewed.current = true;
    if (!previewing.current && run.current) return;
    runSeq.current++;
    if (!previewing.current) return;
    previewing.current = false;
    stopPill();
    setStage("idle");
    swing.set(provider === "ollama" ? 1 : 0);
  }

  function send(fail: boolean) {
    stopPreview();
    finishCurrent();
    if (!fail) {
      const { text, reply } = questions[question];
      book.current = [...book.current, { from: "you", text }, { from: provider, text: reply(provider, book.current) }];
    }
    void play({ id: ++runSeq.current, failed: fail, history: book.current }, question, provider);
  }

  function choose(next: Provider) {
    stopPreview();
    finishCurrent();
    setStage("idle");
    setProvider(next);
    setKeeping(book.current.length > 0 && !prefersReducedMotion());
    const to = next === "ollama" ? 1 : 0;
    if (prefersReducedMotion()) swing.jump(to);
    else swing.set(to);
  }

  // Where everything is. The wire and the pill are drawn from these.
  useEffect(() => {
    const measure = () => {
      const diagram = diagramRef.current!.getBoundingClientRect();
      // Panels shrink a little as they are covered. Undo that here.
      const scale = diagram.width / diagramRef.current!.offsetWidth || 1;
      const middle = (el: Element, edge = 0.5): Point => {
        const box = el.getBoundingClientRect();
        return {
          x: (box.left + box.width * edge - diagram.left) / scale,
          y: (box.top + box.height / 2 - diagram.top) / scale,
        };
      };
      setPlaces({
        small: window.innerWidth < 640,
        slot: middle(slotRef.current!),
        exit: middle(slotRef.current!, 1),
        history: middle(historyRef.current!),
        models: { gemini: middle(modelRefs.current.gemini!, 0.04), ollama: middle(modelRefs.current.ollama!, 0.04) },
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(diagramRef.current!);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    pillHalf.current = (pillRef.current!.offsetWidth / 2) * (places?.small ? SLOT_SCALE : 1);
  }, [carried, places]);

  // The newest message stays at the bottom. Lines share one height, so none is cut.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    // Open at the start of a message: whole messages from the newest up, as many
    // as fit. Extra space goes above the first of them.
    const messages = [...log.children] as HTMLElement[];
    messages.forEach((message) => (message.style.marginTop = ""));
    let from = messages.length;
    let height = 0;
    // Exact heights: rounded ones add up to a cut line. A covered panel is scaled.
    const scale = log.getBoundingClientRect().height / log.offsetHeight || 1;
    const heightOf = (message: HTMLElement) => message.getBoundingClientRect().height / scale;
    while (from > 0 && height + heightOf(messages[from - 1]) <= log.clientHeight + 0.5) {
      height += heightOf(messages[--from]);
    }
    if (from === messages.length) {
      const newest = messages[from - 1];
      log.scrollTop = newest.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop;
      return;
    }
    if (from > 0) messages[from].style.marginTop = `${Math.max(0, log.clientHeight - height)}px`;
    // Not scrollHeight: that includes the distance the new reply still has to slide.
    const above = messages.slice(0, from).reduce((sum, message) => sum + heightOf(message), 0);
    log.scrollTop = from > 0 ? above : 0;
  }, [history, places]);

  useEffect(() => {
    if (!keeping) return;
    const timer = setTimeout(() => setKeeping(false), ms.travel);
    return () => clearTimeout(timer);
  }, [keeping]);

  // Animations play only on screen: leaving mid-run shows the result.
  // The preview starts when all of the diagram is in view, and only once.
  const onScreen = useRef({ preview, stopPreview, finishCurrent });
  useEffect(() => {
    onScreen.current = { preview, stopPreview, finishCurrent };
  });
  const measured = places !== null;
  useEffect(() => {
    if (!measured) return;
    let seen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.9;
        if (visible && !seen) void onScreen.current.preview();
        if (!visible && seen) onScreen.current.stopPreview();
        if (!entry.isIntersecting) onScreen.current.finishCurrent();
        seen = visible;
      },
      { threshold: [0, 0.9] },
    );
    observer.observe(diagramRef.current!);
    return () => observer.disconnect();
  }, [measured]);

  const part = "flex items-center justify-between gap-3 rounded-[4px] border-2 px-3 transition-colors lg:px-5";
  const partTone = (on: boolean) => (on ? "border-ink bg-ink text-paper" : "border-muted bg-panel text-ink");
  const box =
    "flex items-center px-4 font-heading text-xl font-semibold tracking-[-0.02em] sm:px-8 sm:text-3xl lg:px-10 lg:text-4xl";

  return (
    <div
      ref={sceneRef}
      onPointerDownCapture={stopPreview}
      onFocusCapture={stopPreview}
      onKeyDownCapture={stopPreview}
      className="relative isolate [--unit:1.5rem] lg:text-lg lg:[--unit:1.375rem]"
    >
      <div className="flex flex-wrap justify-between gap-x-6 text-base text-muted">
        <p className="font-mono">Simulation, no real AI call</p>
        <h3 className="font-normal max-sm:sr-only">
          <span className="font-mono">History: {history.length} messages</span>
        </h3>
      </div>

      {/* The conversation. Every line is one or two units high, and so is the box. */}
      <div
        ref={logRef}
        role="log"
        aria-label="Chat history"
        tabIndex={0}
        className="mt-1 flex h-[calc(var(--unit)*7)] flex-col overflow-y-auto [overflow-anchor:none] **:transition-none sm:h-[calc(var(--unit)*8)] lg:mt-3 lg:h-[calc(var(--unit)*10)] short:mt-1 short:h-[calc(var(--unit)*8)]"
      >
        {history.length === 0 && (
          <p className="mt-auto max-w-[9em] font-heading text-[2.75rem]/[calc(var(--unit)*2)] font-semibold tracking-[-0.035em] sm:text-6xl/[calc(var(--unit)*3)] lg:text-[5rem]/[calc(var(--unit)*4)]">
            Pick a question and press Send.
          </p>
        )}
        {history.map((message, i) => (
          <m.div
            key={i}
            className="first:mt-auto"
            initial={{ opacity: 0, y: i === last ? 24 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: s(ms.settle), ease: ease.move }}
          >
            <p
              className={
                i === last
                  ? "font-heading text-xl/(--unit) font-semibold tracking-[-0.02em] sm:text-[1.75rem]/[calc(var(--unit)*2)] lg:text-4xl/[calc(var(--unit)*2)]"
                  : "text-sm/(--unit) sm:text-base/(--unit)"
              }
            >
              <span
                className={`font-mono font-normal tracking-normal text-muted ${i === last ? "block text-sm/(--unit) sm:text-base/(--unit)" : "mr-3 leading-0"}`}
              >
                {label(message.from)}{" "}
              </span>
              {message.text}
            </p>
          </m.div>
        ))}
      </div>

      {/* The path. The models on the right are the switch. */}
      <div
        ref={diagramRef}
        data-diagram
        className="relative mt-3 grid h-28 grid-cols-[minmax(0,10fr)_minmax(0,9fr)] gap-x-[14%] [--gap:0.5rem] sm:h-44 sm:[--gap:0.75rem] lg:mt-5 lg:h-56 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-[20%] lg:[--gap:1rem] short:mt-4 short:h-48"
      >
        <svg aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full overflow-visible">
          <m.path
            d={wire}
            fill="none"
            stroke="var(--ink)"
            strokeDasharray={stage === "failed" ? "12 12" : undefined}
            className="[stroke-width:6] lg:[stroke-width:10]"
          />
        </svg>

        {/* All three parts travel as one message. */}
        <div aria-hidden="true" className="grid gap-1.5 lg:gap-2">
          <div className={`${part} ${partTone(joined)}`}>System prompt</div>
          <div ref={historyRef} className={`${part} ${partTone(joined || keeping)}`}>
            History<span className="font-mono">{history.length}</span>
          </div>
          <div ref={slotRef} className={`${part} ${stage === "thinking" ? partTone(true) : "border-dashed border-muted bg-panel text-ink"}`}>
            <span className={stage === "join" || stage === "out" ? "invisible" : ""}>Your question</span>
          </div>
        </div>

        <fieldset className="relative min-w-0">
          <legend className="sr-only">Model</legend>
          <div className="grid h-full grid-rows-2 gap-(--gap)">
            {providers.map((id) => (
              <label
                key={id}
                ref={(el) => {
                  modelRefs.current[id] = el;
                }}
                className={`relative cursor-pointer rounded-[4px] border-2 border-muted bg-panel transition-colors hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink ${box}`}
              >
                <input
                  type="radio"
                  name={`${name}-model`}
                  checked={provider === id}
                  onChange={() => choose(id)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {providerName[id]}
              </label>
            ))}
          </div>
          <m.div
            aria-hidden="true"
            data-fill
            style={{ clipPath: fill }}
            className="pointer-events-none absolute inset-0 grid grid-rows-2 gap-(--gap) bg-ink text-paper"
          >
            {providers.map((id) => (
              <div key={id} className={`justify-between border-2 border-transparent ${box}`}>
                {providerName[id]}
                {provider === id && stage === "failed" && <span>✕</span>}
                {provider === id && stage === "thinking" && (
                  <span className="h-[0.7em] w-[0.3em] animate-pulse bg-paper [animation-duration:600ms]" />
                )}
              </div>
            ))}
          </m.div>
        </fieldset>

        {/* On phones a small dot makes the crossing, behind the boxes. */}
        <m.span
          aria-hidden="true"
          data-dot
          style={{ x: pillX, y: pillY }}
          className={`pointer-events-none absolute -left-2.5 -top-2.5 -z-5 h-5 w-5 rounded-full bg-ink ring-4 ring-panel sm:hidden ${stage === "out" || stage === "back" ? "" : "invisible"}`}
        />

        {/* The question itself, on its way. */}
        <m.div
          aria-hidden="true"
          data-pill
          style={{ x: pillX, y: pillY, scale: pillScale, opacity: pillOpacity }}
          className={`pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 ${moving ? "" : "invisible"}`}
        >
          <div ref={pillRef} className="absolute grid w-max -translate-x-1/2 -translate-y-1/2">
            {[2, 1].map((sheet) => (
              <span
                key={sheet}
                className={`rounded-full border-2 border-ink bg-panel transition-transform [grid-area:1/1] ${
                  stage === "join" || stage === "out" ? (sheet === 2 ? "-translate-y-3" : "-translate-y-1.5") : ""
                }`}
              />
            ))}
            <span className="relative flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-paper ring-4 ring-panel [grid-area:1/1] sm:text-base lg:h-14 lg:px-7 lg:text-lg">
              {carried}
            </span>
          </div>
        </m.div>
      </div>

      {/* The questions, and the two ways to send one. */}
      <div className="mt-3 flex flex-wrap gap-2 lg:mt-6 short:mt-4">
        <fieldset className="contents">
          <legend className="sr-only">Pick a question</legend>
          {questions.map(({ text }, i) => (
            <label
              key={text}
              ref={(el) => {
                questionRefs.current[i] = el;
              }}
              className={`relative flex min-h-11 cursor-pointer items-center rounded-full border-2 px-5 font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink max-sm:w-full lg:min-h-14 lg:px-6 ${
                question === i ? "border-ink bg-ink text-paper" : "border-muted hover:border-ink"
              }`}
            >
              <input
                type="radio"
                name={`${name}-question`}
                checked={question === i}
                onChange={() => setQuestion(i)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {text}
            </label>
          ))}
        </fieldset>
        <div className="flex gap-2 max-sm:w-full max-sm:*:grow lg:ml-auto">
          <button type="button" onClick={() => send(false)} className={`${buttonStyles.primary} lg:min-h-14 lg:text-lg`}>
            Send
          </button>
          <button type="button" onClick={() => send(true)} className={`${buttonStyles.secondary} lg:min-h-14 lg:text-lg`}>
            Fail this call
          </button>
        </div>
      </div>
      <p role="status" className="mt-2 min-h-12 leading-6 sm:min-h-6 lg:mt-3 lg:min-h-7 lg:leading-7">
        {status}
      </p>
    </div>
  );
}
