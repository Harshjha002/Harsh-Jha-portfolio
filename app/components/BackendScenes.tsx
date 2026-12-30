"use client";

import type { ReactNode } from "react";
import { cssEase, ms } from "@/lib/motion";
import { useScene } from "./useScene";

/*
 * One picture per backend project, each with its own shape: Finance rises,
 * Ask runs across, Wallet fills and empties. They only show what the code
 * really does, and carry no totals. The large line above says it in words.
 */

const scene = "relative h-72 font-heading font-semibold tracking-[-0.03em] sm:h-80 short:h-64";
const show = (on: boolean) => `transition-opacity ${on ? "opacity-100" : "opacity-0"}`;
const move = (property: string, duration: number = ms.travel) => ({
  transition: `${property} ${duration}ms ${cssEase.move}`,
});

/** A block that fills with solid colour. The words on it turn over exactly where the edge passes. */
function Block({ filled, from, dashed = false, children }: { filled: number; from: "left" | "bottom"; dashed?: boolean; children: ReactNode }) {
  const rest = 100 - filled;
  const body = "absolute inset-0 flex flex-col justify-between p-3 sm:p-5 lg:p-7";
  return (
    <>
      <div className={`${body} rounded-[4px] border-2 border-muted bg-panel ${dashed ? "border-dashed" : ""}`}>{children}</div>
      <div
        className={`${body} rounded-[4px] border-2 border-ink bg-ink text-paper`}
        style={{ ...move("clip-path"), clipPath: from === "left" ? `inset(0 ${rest}% 0 0)` : `inset(${rest}% 0 0 0)` }}
      >
        {children}
      </div>
    </>
  );
}

/** Row locking: the second transfer is held behind a bar until the first is done. */
const FINANCE = [400, 1100, 2300, 3000, 3300, 4000] as const;
export function FinanceScene() {
  const { ref, step } = useScene<HTMLDivElement>(FINANCE);
  const open = step >= 4;
  const lanes = [
    { name: "Transfer 1", filled: step >= 3 ? 100 : step >= 1 ? 55 : 0, word: step >= 3 ? "Done" : "" },
    { name: "Transfer 2", filled: step >= 5 ? 100 : step >= 1 ? 34 : 0, word: step >= 6 ? "Done" : step >= 2 && !open ? "Waiting" : "" },
  ];
  const half = "flex w-1/2 items-center bg-muted px-2 leading-none text-paper sm:px-5";

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} data-last={step === FINANCE.length} className={`${scene} grid grid-cols-2 gap-2 sm:gap-4`}>
      {lanes.map(({ name, filled, word }, i) => (
        <div key={name} className="relative overflow-hidden rounded-[4px]">
          <Block filled={filled} from="bottom">
            <span className="text-2xl leading-none sm:text-4xl lg:text-5xl">{name}</span>
            <span className="text-3xl leading-none sm:text-5xl lg:text-7xl short:text-5xl">{word}</span>
          </Block>
          {i === 1 && (
            <div className="absolute inset-x-0 bottom-[36%] flex h-12 text-lg sm:h-16 sm:text-2xl lg:text-3xl">
              <span className={half} style={{ ...move("transform"), transform: open ? "translateX(-101%)" : "none" }}>
                Wallet row
              </span>
              <span className={`${half} justify-end`} style={{ ...move("transform"), transform: open ? "translateX(101%)" : "none" }}>
                Locked
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Kafka: the question opens at once. The event crosses, and the view is counted afterwards. */
const ASK = [300, 900, 1700, 2500] as const;
export function AskScene() {
  const { ref, step } = useScene<HTMLDivElement>(ASK);
  const along = step >= 3 ? 1 : step >= 2 ? 0.42 : 0;
  // On phones the words sit under the line, so the picture has the whole width.
  const word = "absolute top-[89%] text-lg leading-none transition-colors sm:text-3xl lg:text-5xl";
  const above = "lg:top-1/2 lg:-translate-y-[calc(100%+1.75rem)]";
  const tone = (on: boolean) => (on ? "text-ink" : "text-muted");

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} data-last={step === ASK.length} className={`${scene} @container-[size]`}>
      <span className="absolute inset-x-0 top-[82%] h-2 -translate-y-1/2 bg-line lg:top-1/2 lg:h-4" />
      <span
        className="absolute inset-x-0 top-[82%] h-2 origin-left bg-ink lg:top-1/2 lg:h-4"
        style={{ ...move("transform", ms.page), transform: `translateY(-50%) scaleX(${along})` }}
      />
      <span className={`${word} ${above} left-0 ${tone(step >= 1)}`}>Question opened</span>
      <span className={`${word} ${above} left-[54%] lg:left-[42%] ${tone(step >= 3)}`}>Kafka</span>
      <span className={`${word} right-0 lg:left-[42%] lg:right-auto lg:top-1/2 lg:translate-y-7 ${tone(step >= 4)}`}>Views</span>
      {/* The line runs on behind it, and becomes the bar of the plus on wide screens. */}
      <span
        data-picture
        className="absolute right-0 top-[39%] origin-bottom-right text-[min(106cqh,90cqw)] leading-[0.72] tracking-[-0.07em] lg:top-1/2 lg:text-[128cqh]"
        style={{ ...move("transform", ms.settle), transform: `translateY(-50%) scale(${step >= 4 ? 1 : 0})` }}
      >
        +1
      </span>
    </div>
  );
}

/** Saga: the last step fails, so the finished steps are undone in reverse. */
const WALLET = [300, 1000, 1700, 2400, 3100, 3800] as const;
export function WalletScene() {
  const { ref, step } = useScene<HTMLDivElement>(WALLET);
  const steps = [
    { name: "Debit", filled: step >= 1 && step < 6 ? 100 : 0, word: step >= 6 ? "Undone" : "" },
    { name: "Credit", filled: step >= 2 && step < 5 ? 100 : 0, word: step >= 5 ? "Undone" : "" },
    { name: "Update status", filled: step === 3 ? 60 : 0, word: step >= 4 ? "Failed" : "" },
  ];

  return (
    <div ref={ref} aria-hidden="true" data-scene={step} data-last={step === WALLET.length} className={`${scene} grid grid-cols-3 gap-1.5 sm:gap-3`}>
      {steps.map(({ name, filled, word }, i) => (
        <div key={name} className="relative">
          <Block filled={filled} from="left" dashed={i === 2 && step >= 4}>
            <span className="text-xl leading-none sm:text-4xl lg:text-5xl">{name}</span>
            <span className={`text-[1.375rem] leading-none sm:text-5xl lg:text-7xl ${show(word !== "")}`}>{word || "\u00a0"}</span>
          </Block>
        </div>
      ))}
    </div>
  );
}
