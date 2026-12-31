"use client";

import { Fragment, type ReactNode } from "react";
import { ms } from "@/lib/motion";
import type { Project } from "@/lib/projects";
import { useStill } from "../useStill";
import { control, fade, Line, move, Stop, Token, type Tone } from "./shapes";
import { Stage, type Details } from "./Stage";
import { useScene } from "./useScene";

/*
 * Finance, Ask and Wallet. Each scene shows only what the code really does and
 * carries no totals. The large line above says it in words.
 */

type Props = { project: Project; details: Details };

function Scene({ project, details, times, draw }: Props & { times: readonly number[]; draw: (step: number) => ReactNode }) {
  const { ref, step, play } = useScene(times);
  const still = useStill();
  return (
    <Stage
      project={project}
      details={details}
      caption={project.caption}
      scene={
        <div ref={ref} aria-hidden="true" data-scene={step} data-last={step === times.length} className="absolute inset-0">
          {draw(step)}
        </div>
      }
      controls={
        // Without motion the scene is already finished, so there is nothing to play.
        <button type="button" onClick={play} disabled={still} className={control.main}>
          Play again
        </button>
      }
    />
  );
}

/** Starting over is a jump, not a journey back. */
const at = (step: number, duration: number) => (step === 0 ? 0 : duration);

/** Row locking: both transfers need one wallet row. The second is held until the first is done. */
const FINANCE = [300, 1000, 2200, 3000, 3800, 4500] as const;
const beforeRow = "calc(55% - var(--row) / 2 - var(--dot) * 0.75)";
export function FinanceStage(props: Props) {
  return (
    <Scene
      {...props}
      times={FINANCE}
      draw={(step) => {
        const locked = step >= 1 && step < 4;
        const lanes = [
          { at: step >= 3 ? "100%" : step >= 1 ? "55%" : "0%", word: step >= 4 ? "Done" : "" },
          {
            at: step >= 5 ? "100%" : step >= 4 ? "55%" : step >= 2 ? beforeRow : "0%",
            word: step >= 6 ? "Done" : step >= 2 && step < 4 ? "Waiting" : "",
          },
        ];
        return (
          <>
            <span className="absolute left-[55%] top-0 -translate-x-1/2 whitespace-nowrap">Wallet row</span>
            {lanes.map((lane, i) => (
              <div key={i} className={`absolute inset-x-0 h-[calc(50%-1rem)] ${i ? "bottom-0" : "top-8"}`}>
                {/* The two halves of one wallet row. */}
                <span
                  className={`absolute inset-y-0 left-[55%] w-(--row) -translate-x-1/2 border-x-4 border-muted ${i ? "rounded-b-[4px] border-b-4" : "rounded-t-[4px] border-t-4"}`}
                />
                <div className="absolute inset-x-[calc(var(--dot)/2)] inset-y-0">
                  <Line to={lane.at} duration={at(step, ms.travel)} />
                </div>
                {i === 1 && (
                  <span className="absolute inset-y-0 left-[55%] w-(--row) -translate-x-1/2">
                    {/* Open, the lock stays as a crimson bar: this is where the second one waited. */}
                    <span
                      className="absolute inset-0 origin-bottom rounded-b-[4px] bg-stop"
                      style={{ ...move(at(step, ms.flood)), transform: `scaleY(${locked ? 1 : step >= 4 ? 0.14 : 0})` }}
                    />
                    <span className={`absolute inset-0 grid place-items-center text-on-stop ${fade(locked)}`}>Locked</span>
                  </span>
                )}
                {["left-0", "right-0"].map((end) => (
                  <span key={end} className={`absolute top-1/2 -translate-y-1/2 ${end}`}>
                    <Stop tone={end === "left-0" ? "on" : "idle"} />
                  </span>
                ))}
                <div className="absolute inset-x-[calc(var(--dot)/2)] inset-y-0">
                  <Token at={lane.at} duration={at(step, ms.travel)} />
                </div>
                <span className="absolute bottom-[calc(50%+var(--dot)/2+0.25rem)] left-0">Transfer {i + 1}</span>
                <span className={`absolute bottom-[calc(50%+var(--dot)/2+0.25rem)] right-0 ${fade(lane.word !== "")}`}>{lane.word}</span>
              </div>
            ))}
          </>
        );
      }}
    />
  );
}

/** Kafka: the question opens at once. The event crosses, and the view is counted afterwards. */
const ASK = [300, 700, 1700, 2500] as const;
export function AskStage(props: Props) {
  return (
    <Scene
      {...props}
      times={ASK}
      draw={(step) => {
        const along = step >= 3 ? 1 : step >= 2 ? 0.5 : 0;
        const above = "absolute bottom-[calc(50%+var(--dot)/2+0.75rem)] whitespace-nowrap";
        return (
          <>
            <div className="absolute inset-y-0 left-[calc(var(--dot)/2)] right-[calc(var(--disc)/2)]">
              <Line to={`${along * 100}%`} duration={at(step, ms.page)} />
              <span className="absolute left-1/2 top-1/2 -translate-1/2">
                <Stop tone={step >= 3 ? "full" : "idle"} />
              </span>
              <span className={`${above} left-1/2 -translate-x-1/2 ${step >= 2 ? "" : "text-muted"} max-sm:bottom-auto max-sm:top-[calc(50%+var(--dot)/2+0.5rem)]`}>
                Kafka
              </span>
              <Token at={`${along * 100}%`} duration={at(step, ms.page)} />
            </div>
            <span className="absolute left-0 top-1/2 -translate-y-1/2">
              <Stop tone={step >= 1 ? "full" : "idle"} />
            </span>
            <span className={`${above} left-0 ${step >= 1 ? "" : "text-muted"}`}>Question opened</span>
            <span className="absolute right-0 top-1/2 w-(--disc) -translate-y-1/2">
              <Stop tone="idle" size="size-(--disc)" />
              <span
                className="stage-line absolute inset-0 grid place-items-center rounded-full bg-stop text-on-stop"
                style={{ ...move(at(step, ms.flood)), transform: `scale(${step >= 4 ? 1 : 0})` }}
              >
                +1
              </span>
              <span className={`absolute inset-x-0 bottom-full mb-2 text-center ${step >= 4 ? "" : "text-muted"}`}>Views</span>
            </span>
          </>
        );
      }}
    />
  );
}

/** Saga: the last step fails, so the finished steps are undone in reverse. */
const WALLET = [300, 1000, 1700, 2700, 3400, 4100] as const;
export function WalletStage(props: Props) {
  return (
    <Scene
      {...props}
      times={WALLET}
      draw={(step) => {
        const steps: { name: string; tone: Tone; word: string }[] = [
          { name: "Debit", tone: step >= 1 && step < 5 ? "full" : "idle", word: step >= 5 ? "Undone" : "" },
          { name: "Credit", tone: step >= 2 && step < 4 ? "full" : "idle", word: step >= 4 ? "Undone" : "" },
          { name: "Update status", tone: step >= 3 ? "blocked" : "idle", word: step >= 3 ? "Failed" : "" },
        ];
        const reached = step === 0 || step >= 5 ? "0%" : step === 1 || step === 4 ? "50%" : "100%";
        return (
          <div className="flex h-full flex-col justify-center">
            <div className="relative flex justify-between">
              <span className="absolute inset-x-[calc(var(--disc)/2)] inset-y-0">
                <Line to={reached} duration={at(step, ms.travel)} />
              </span>
              {steps.map(({ name, tone }) => (
                <Stop key={name} tone={tone} size="size-(--disc)" />
              ))}
            </div>
            {/* Names in one row, words in the next, also where a name needs two lines. */}
            <div className="mt-3 grid grid-flow-col grid-cols-[repeat(3,var(--disc))] grid-rows-[auto_auto] justify-between text-center">
              {steps.map(({ name, tone, word }) => (
                <Fragment key={name}>
                  <span className={tone === "idle" && !word ? "text-muted" : ""}>{name}</span>
                  <span className={fade(word !== "")}>{word || "\u00a0"}</span>
                </Fragment>
              ))}
            </div>
          </div>
        );
      }}
    />
  );
}
