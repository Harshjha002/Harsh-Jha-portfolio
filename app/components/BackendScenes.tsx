"use client";

import { cssEase, ms } from "@/lib/motion";
import { useScene } from "./useScene";

/*
 * One picture per backend project. They only show what the code really does,
 * and carry no numbers. The large line above each one says the same in words.
 * Positions are shares of the scene's width (cqw), so they fit any screen.
 */

const glide = { transition: `transform ${ms.travel}ms ${cssEase.move}` };
const scene =
  "@container relative h-56 overflow-hidden font-heading text-base font-semibold tracking-[-0.02em] sm:h-64 sm:text-2xl lg:h-72 lg:text-3xl short:h-60";
const outline = "border-2 border-muted bg-panel text-ink";
const solid = "border-2 border-ink bg-ink text-paper";
const wire = "absolute h-1.5 -translate-y-1/2 bg-ink lg:h-2.5";
const show = (on: boolean) => `transition-opacity ${on ? "opacity-100" : "opacity-0"}`;

/** Row locking: the first transfer holds the wallet row, the second waits. */
const FINANCE = [500, 1300, 2700, 3300, 4500] as const;
export function FinanceScene() {
  const { ref, step } = useScene<HTMLDivElement>(FINANCE);
  const lanes = [
    { name: "Transfer 1", top: "top-[37%]", inside: step === 1 || step === 2, waiting: false, done: step >= 3 },
    { name: "Transfer 2", top: "top-[85%]", inside: step === 4, waiting: step === 2 || step === 3, done: step >= 5 },
  ];
  const locked = lanes.some((lane) => lane.inside);

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} className={scene}>
      <div
        className={`absolute inset-y-0 right-0 w-[46%] rounded-[4px] p-2.5 transition-colors sm:p-4 lg:px-8 ${locked ? solid : outline}`}
      >
        Wallet row
        <span className={`absolute left-2.5 top-[61%] -translate-y-1/2 sm:left-4 lg:left-8 ${show(locked)}`}>Locked</span>
      </div>
      {lanes.map(({ name, top, inside, waiting, done }) => (
        <div key={name}>
          <span className={`absolute left-0 -translate-y-1/2 ${top} ${show(waiting)}`}>Waiting</span>
          <span className={`absolute left-[33%] -translate-y-1/2 ${top} ${show(done)}`}>Done</span>
          <span
            className={`absolute left-0 flex h-11 w-[30%] items-center justify-center rounded-full border-2 transition-colors sm:h-14 lg:h-16 short:h-13 ${top} ${
              inside ? "border-ink bg-panel text-ink" : "border-ink bg-ink text-paper"
            }`}
            style={{ ...glide, transform: `translate(${inside ? 62 : waiting ? 22.5 : 0}cqw, -50%)` }}
          >
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Kafka: the question opens at once, and the view is counted afterwards. */
const ASK = [400, 1000, 1700, 2300, 3000] as const;
export function AskScene() {
  const { ref, step } = useScene<HTMLDivElement>(ASK);
  const at = step < 2 ? 20 : step < 4 ? 54 : 85;

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} className={scene}>
      <span className={`${wire} left-[20%] right-[10%] top-1/2`} />
      <div
        className={`absolute left-0 top-1/2 z-10 flex h-2/3 w-[32%] -translate-y-1/2 items-center rounded-[4px] px-2.5 transition-colors sm:px-4 lg:px-8 ${step >= 1 ? solid : outline}`}
      >
        Question opened
      </div>
      <div
        className={`absolute left-[43%] top-1/2 z-10 flex h-1/2 w-[22%] -translate-y-1/2 items-center justify-center rounded-[4px] transition-colors ${step === 3 ? solid : outline}`}
      >
        Kafka
      </div>
      <span
        className="absolute left-0 top-1/2 h-6 w-6 rounded-full bg-ink ring-4 ring-panel lg:h-9 lg:w-9"
        style={{ ...glide, transform: `translate(calc(${at}cqw - 50%), -50%)`, visibility: step === 0 ? "hidden" : "visible", zIndex: 5 }}
      />
      <div className={`absolute inset-y-0 right-0 z-10 w-[24%] rounded-[4px] p-2.5 sm:p-4 lg:px-8 ${outline}`}>
        Views
        <span
          className="absolute inset-x-0 top-[58%] text-center text-[clamp(2.75rem,14cqw,10rem)] leading-none tracking-[-0.06em]"
          style={{ ...glide, transform: `translateY(-50%) scale(${step >= 5 ? 1 : 0})` }}
        >
          +1
        </span>
      </div>
    </div>
  );
}

/** Saga: a step fails, so the finished step before it is undone. */
const WALLET = [500, 1300, 2000, 2900, 3700] as const;
export function WalletScene() {
  const { ref, step } = useScene<HTMLDivElement>(WALLET);
  const failed = step >= 3;
  const undone = step >= 5;
  const at = step === 2 || step === 3 ? 36 : step >= 1 ? 14 : 0;
  const steps = [
    { name: "Debit", left: "left-0", look: step >= 1 && !undone ? solid : outline, note: "Undone", on: undone },
    { name: "Credit", left: "left-[36%]", look: failed ? `${outline} border-dashed` : outline, note: "Failed", on: failed },
    { name: "Update status", left: "left-[72%]", look: outline, note: "", on: false },
  ];

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} className={scene}>
      <span className={`${wire} left-[14%] right-[14%] top-[48%]`} />
      {steps.map(({ name, left, look, note, on }) => (
        <div key={name}>
          <div className={`absolute top-0 h-[72%] w-[28%] rounded-[4px] p-2.5 leading-tight transition-colors sm:p-4 lg:px-8 lg:py-6 ${left} ${look}`}>
            {name}
          </div>
          <span className={`absolute bottom-0 text-xl sm:text-3xl lg:text-5xl ${left} ${show(on)}`}>{note}</span>
        </div>
      ))}
      <span
        className={`absolute left-0 top-[48%] flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper ring-4 ring-panel sm:h-14 sm:w-14 lg:h-16 lg:w-16 ${show(step >= 1 && !undone)}`}
        style={{ ...glide, transform: `translate(calc(${at}cqw - 50%), -50%)` }}
      >
        ₹
      </span>
    </div>
  );
}
