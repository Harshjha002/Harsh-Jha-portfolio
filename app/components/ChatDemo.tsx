"use client";

import { animate, useMotionValue, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState } from "react";
import { failure, providerName, providers, questions, sharedHistoryNote, type Message, type Provider } from "@/lib/chatDemo";
import { ease, ms, prefersReducedMotion, s, spring, wait } from "@/lib/motion";
import { revealOnSmallScreens } from "@/lib/reveal";
import { buttonStyles } from "./ui";

/*
 * A browser-only simulation of the chatbot. As in the transfer demo, every
 * press is decided at once in a ref and the animation only shows the result,
 * so fast presses can't lose, double or reorder messages.
 */

type Run = { id: number; failed: boolean; history: Message[] };
type Stage = "idle" | "gather" | "out" | "thinking" | "back" | "failed";

// The wire is drawn on a 100 x 148 grid that stretches to fit the diagram.
const HEIGHT = 148;
const START = HEIGHT / 2;
const END: Record<Provider, number> = { gemini: 33, ollama: 115 };

/** Where the packet is on the wire, for t from 0 to 1. */
const alongX = (t: number) => 150 * (1 - t) ** 2 * t + 150 * (1 - t) * t ** 2 + 100 * t ** 3;
const alongY = (t: number, end: number) =>
  START * ((1 - t) ** 3 + 3 * (1 - t) ** 2 * t) + end * (3 * (1 - t) * t ** 2 + t ** 3);

export default function ChatDemo() {
  const name = useId();
  const [question, setQuestion] = useState(0);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [history, setHistory] = useState<Message[]>([]);
  const [stage, setStage] = useState<Stage>("idle");
  const [lit, setLit] = useState(0);
  const [keeping, setKeeping] = useState(false);
  /** Which model the diagram points at during the preview. */
  const [previewing, setPreviewing] = useState<Provider | null>(null);

  const book = useRef<Message[]>([]);
  const run = useRef<Run | null>(null);
  const runSeq = useRef(0);
  const previewed = useRef(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const latestRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const end = useSpring(END.gemini, spring.swing);
  const travel = useMotionValue(0);
  const wire = useTransform(end, (y) => `M0 ${START} C50 ${START} 50 ${y} 100 ${y}`);
  const packetX = useTransform(travel, (t) => `${alongX(t)}%`);
  const packetY = useTransform(() => `${(alongY(travel.get(), end.get()) / HEIGHT) * 100}%`);

  const status = stage === "failed" ? failure[provider] : sharedHistoryNote(provider, history);
  const pointsAt = previewing ?? provider;
  const latest = history[history.length - 1];
  const packet = stage === "out" || stage === "back";

  /** Snap the current run to its end state. */
  function finishCurrent() {
    const current = run.current;
    if (!current) return;
    run.current = null;
    travel.jump(0);
    setLit(0);
    setStage(current.failed ? "failed" : "idle");
    setHistory(current.history);
  }

  async function play(next: Run) {
    run.current = next;
    const alive = () => run.current?.id === next.id;
    if (prefersReducedMotion()) return finishCurrent();
    revealOnSmallScreens(controlsRef.current!, latestRef.current!);

    travel.jump(0);
    setStage("gather");
    for (let slip = 1; slip <= 3; slip++) {
      setLit(slip);
      await wait(ms.quick);
      if (!alive()) return;
    }
    setStage("out");
    await animate(travel, 1, { duration: s(ms.travel), ease: ease.move });
    if (!alive()) return;
    setStage("thinking");
    await wait(ms.travel);
    if (!alive()) return;
    if (!next.failed) {
      setStage("back");
      await animate(travel, 0, { duration: s(ms.travel), ease: ease.move });
      if (!alive()) return;
    }
    finishCurrent();
  }

  /**
   * One quiet look at what the panel does: a message goes to Gemini, then the
   * wire swings to Ollama and back. It adds nothing to the history.
   */
  async function preview() {
    if (previewed.current || prefersReducedMotion()) return;
    previewed.current = true;
    const id = ++runSeq.current;
    const alive = () => runSeq.current === id;
    await wait(ms.settle);
    if (!alive()) return;
    setPreviewing("gemini");
    setStage("out");
    await animate(travel, 1, { duration: s(ms.travel), ease: ease.move });
    if (!alive()) return;
    setStage("idle");
    for (const next of ["ollama", "gemini"] as const) {
      await wait(ms.settle);
      if (!alive()) return;
      setPreviewing(next);
      end.set(END[next]);
      await wait(ms.travel);
      if (!alive()) return;
    }
    travel.jump(0);
    setPreviewing(null);
  }

  /** The visitor has taken over, or left. The preview does not come back. */
  function stopPreview() {
    previewed.current = true;
    if (!previewing && run.current) return;
    runSeq.current++;
    if (!previewing) return;
    travel.jump(0);
    setStage("idle");
    setPreviewing(null);
    end.set(END[provider]);
  }

  function send(fail: boolean) {
    stopPreview();
    finishCurrent();
    if (!fail) {
      const { text, reply } = questions[question];
      book.current = [...book.current, { from: "you", text }, { from: provider, text: reply(provider, book.current) }];
    }
    void play({ id: ++runSeq.current, failed: fail, history: book.current });
  }

  function choose(next: Provider) {
    stopPreview();
    finishCurrent();
    setStage("idle");
    setProvider(next);
    setKeeping(book.current.length > 0 && !prefersReducedMotion());
    if (prefersReducedMotion()) end.jump(END[next]);
    else end.set(END[next]);
  }

  // The newest question goes to the top of the box, so no line is cut in half.
  useEffect(() => {
    const log = logRef.current;
    const newest = log?.children[history.length - 2] as HTMLElement | undefined;
    if (log && newest) log.scrollTop = newest.offsetTop - 12;
  }, [history]);

  // While the wire swings, the history lights up: it is the part that stays.
  useEffect(() => {
    if (!keeping) return;
    const timer = setTimeout(() => setKeeping(false), ms.travel);
    return () => clearTimeout(timer);
  }, [keeping]);

  // Animations play only on screen: leaving mid-run shows the result.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) finishCurrent();
    });
    observer.observe(diagramRef.current!);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finishCurrent only uses refs and setters
  }, []);

  // The preview starts when most of the diagram is in view, and only once.
  const previewControls = useRef({ preview, stopPreview });
  useEffect(() => {
    previewControls.current = { preview, stopPreview };
  });
  useEffect(() => {
    let seen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.9;
        if (visible && !seen) void previewControls.current.preview();
        if (!visible && seen) previewControls.current.stopPreview();
        seen = visible;
      },
      { threshold: 0.9 },
    );
    observer.observe(diagramRef.current!);
    return () => observer.disconnect();
  }, []);

  const slips = ["System prompt", "History", "Your question"];

  return (
    <div className="grid gap-x-12 gap-y-2 sm:gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div ref={controlsRef} onPointerDownCapture={stopPreview} onFocusCapture={stopPreview} onKeyDownCapture={stopPreview}>
        <p className="font-mono text-muted">Simulation, no real AI call</p>

        <fieldset className="mt-2 sm:mt-4">
          <legend className="font-medium">Pick a question</legend>
          <div className="mt-1">
            {questions.map(({ text }, i) => (
              <label key={text} className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line">
                <input
                  type="radio"
                  name={`${name}-question`}
                  checked={question === i}
                  onChange={() => setQuestion(i)}
                  className="h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-full border border-muted transition-[border-width] checked:border-[5px] checked:border-ink focus-visible:rounded-full"
                />
                {text}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-3 sm:mt-5">
          <legend className="font-medium max-sm:sr-only">Model</legend>
          <div className="relative grid grid-cols-2 sm:mt-2 sm:inline-grid rounded-[4px] border border-ink">
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-1/2 bg-ink transition-transform ${provider === "ollama" ? "translate-x-full" : ""}`}
            />
            {providers.map((id) => (
              <label
                key={id}
                className={`relative flex min-h-11 cursor-pointer items-center justify-center px-6 font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink ${
                  provider === id ? "text-paper" : "text-ink"
                }`}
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
        </fieldset>

        <div className="mt-2 flex flex-wrap gap-2 sm:mt-6 max-sm:*:grow">
          <button type="button" onClick={() => send(false)} className={buttonStyles.primary}>
            Send
          </button>
          <button type="button" onClick={() => send(true)} className={buttonStyles.secondary}>
            Fail this call
          </button>
        </div>
        <p role="status" className="mt-2 min-h-12 leading-6 sm:mt-4">
          {status}
        </p>
      </div>

      <div>
        {/* The message on its way. The history below says the same thing in text. */}
        <div
          ref={diagramRef}
          aria-hidden="true"
          className="grid h-24 grid-cols-[auto_minmax(3rem,1fr)_auto] sm:h-40 lg:h-56"
        >
          {/* The bracket: all three parts travel as one message. */}
          <div className="grid gap-1.5 border-r-2 border-ink pr-2 sm:gap-2 lg:gap-3 lg:pr-3">
            {slips.map((slip, i) => (
              <div
                key={slip}
                className={`flex items-center justify-between gap-3 rounded-[4px] border px-2.5 transition-colors lg:min-w-48 lg:px-5 ${
                  lit > i || (keeping && i === 1) ? "border-ink bg-ink text-paper" : "border-muted text-ink"
                }`}
              >
                {slip}
                {i === 1 && <span className="font-mono">{history.length}</span>}
              </div>
            ))}
          </div>

          <div className="relative">
            <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <m.path
                d={wire}
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3"
                strokeDasharray={stage === "failed" ? "3 9" : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <m.div style={{ x: packetX, y: packetY }} className="absolute inset-0">
              <span
                className={`absolute -left-4 -top-4 flex h-8 w-8 flex-col items-center justify-center gap-1 lg:-left-7 lg:-top-7 lg:h-14 lg:w-14 lg:gap-1.5 rounded-[4px] border-2 border-ink transition-opacity ${
                  packet ? "opacity-100" : "opacity-0"
                } ${stage === "back" ? "bg-ink" : "bg-panel"}`}
              >
                {stage === "back" ? (
                  <span className="h-0.5 w-4 bg-paper lg:w-7" />
                ) : (
                  slips.map((slip) => <span key={slip} className="h-0.5 w-4 bg-ink lg:w-7" />)
                )}
              </span>
            </m.div>
          </div>

          <div className="grid gap-2 sm:gap-4">
            {providers.map((id) => {
              const chosen = pointsAt === id;
              const busy = chosen && stage === "thinking";
              return (
                <div
                  key={id}
                  className={`flex min-w-24 items-center justify-center gap-2 rounded-[4px] px-4 transition-colors sm:min-w-44 ${
                    busy
                      ? "border-2 border-ink bg-ink text-paper"
                      : chosen
                        ? `border-2 border-ink ${stage === "failed" ? "border-dashed" : ""}`
                        : "border border-line text-muted"
                  }`}
                >
                  {providerName[id]}
                  {chosen && stage === "failed" && <span>✕</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Small screens: the newest reply sits right under the animation. */}
        <div
          ref={latestRef}
          aria-hidden={history.length > 0}
          className="mt-3 min-h-30 leading-6 sm:mt-4 lg:hidden"
        >
          {latest && latest.from !== "you" ? (
            <m.div key={history.length} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <p className="font-mono text-muted">{providerName[latest.from]} · Prepared reply</p>
              <p>{latest.text}</p>
            </m.div>
          ) : (
            <p className="text-muted">Pick a question and press Send.</p>
          )}
        </div>

        <h3 className="mt-6 border-b border-ink pb-2 text-base font-semibold">
          History: {history.length} messages
        </h3>
        <div
          ref={logRef}
          role="log"
          aria-label="Chat history"
          tabIndex={0}
          className="relative h-48 overflow-y-auto py-3 leading-6"
        >
          {history.length === 0 && <p className="text-muted max-lg:hidden">Pick a question and press Send.</p>}
          {history.map((message, i) => (
            <m.div key={i} className="pb-3 last:min-h-40" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <p className="font-mono text-muted">
                {message.from === "you" ? "You" : `${providerName[message.from]} · Prepared reply`}
              </p>
              <p>{message.text}</p>
            </m.div>
          ))}
        </div>
      </div>
    </div>
  );
}
