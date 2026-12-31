"use client";

import { useEffect, useId, useRef } from "react";
import { balanceOf, stops } from "@/lib/ledger";
import { formatRupees } from "@/lib/money";
import { cssEase, ms, prefersReducedMotion } from "@/lib/motion";
import type { Project } from "@/lib/projects";
import { tidy } from "@/lib/text";
import { control, fade, Line, move, Stop, Token, type Tone } from "./shapes";
import { Stage, type Details } from "./Stage";
import type { LedgerDemo } from "./useLedger";
import { useLeave } from "./useScene";

const last = stops.length - 1;
/** Wide enough for the longest name, so the buttons keep their place when the names change. */
const buttonSize = "whitespace-nowrap max-sm:flex-1 max-sm:px-1 sm:min-w-40";

/** A transfer runs along one path. A repeat is stopped, and crimson fills the stage. */
export default function LedgerStage({ project, details, demo }: { project: Project; details: Details; demo: LedgerDemo }) {
  const input = useId();
  const { view, status, entries, rows } = demo;
  const scene = useLeave<HTMLDivElement>(demo.finish);
  const posted = entries.filter((e) => rows[e.txn] === "posted");

  const toneOf = (i: number): Tone => {
    if (view.blocked?.stop === i) return view.blocked.tone === "stopped" ? "blocked" : "rejected";
    if (i === 0) return "on";
    return i <= view.passed ? "full" : "idle";
  };
  const wordOf = (i: number) => (view.blocked?.stop !== i ? "" : view.blocked.tone === "stopped" ? "STOP" : "Rejected");

  return (
    // Any press ends a big moment at once. A press on a button also does its job.
    <div onPointerDownCapture={demo.interrupt} onKeyDownCapture={(e) => e.key === "Escape" && demo.interrupt()}>
      <Stage
        project={project}
        details={details}
        caption={status?.text ?? project.caption}
        note="Simulation, runs in your browser"
        scene={
          <div ref={scene} data-path className="absolute inset-0">
            <div aria-hidden="true" className="absolute inset-0">
              <div className="absolute inset-x-[calc(var(--dot)/2)] inset-y-0">
                <Line to={`${(view.passed / last) * 100}%`} duration={view.passed ? ms.quick : 0} />
                {stops.map((name, i) => {
                  const edge = i === 0 ? "left-[calc(var(--dot)/-2)]" : i === last ? "right-[calc(var(--dot)/-2)]" : "left-1/2 -translate-x-1/2";
                  // On phones every other name goes below the line, so all of them fit.
                  const below = i % 2 === 1;
                  return (
                    <div key={name} data-stop={name} className="absolute inset-y-0 w-0" style={{ left: `${(i / last) * 100}%` }}>
                      <span className="absolute left-0 top-1/2 -translate-1/2">
                        <Stop tone={toneOf(i)} />
                      </span>
                      <span
                        className={`absolute whitespace-nowrap ${edge} ${below ? "max-sm:top-[calc(50%+var(--dot)/2+0.5rem)]" : "max-sm:bottom-[calc(50%+var(--dot)/2+0.5rem)]"} sm:bottom-[calc(50%+var(--dot)/2+0.75rem)] ${toneOf(i) === "idle" ? "text-muted" : ""}`}
                      >
                        {name}
                      </span>
                      <span
                        className={`absolute whitespace-nowrap ${edge} top-[calc(50%+var(--dot)/2+2rem)] sm:top-[calc(50%+var(--dot)/2+0.75rem)] ${fade(wordOf(i) !== "")}`}
                      >
                        {wordOf(i)}
                      </span>
                    </div>
                  );
                })}
                <Token at={`${(view.at / last) * 100}%`} duration={view.duration} hidden={view.hidden}>
                  ₹
                </Token>
              </div>
            </div>
            <Balance account="A" paise={balanceOf(posted, "A")} commits={demo.commits} />
            <Balance account="B" paise={balanceOf(posted, "B")} commits={demo.commits} />
          </div>
        }
        controls={
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              demo.send();
            }}
            className="flex flex-wrap gap-2 sm:gap-3"
          >
            <label htmlFor={input} className="sr-only">
              Amount to send from A to B (₹)
            </label>
            <div className="relative max-sm:w-full">
              <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                ₹
              </span>
              <input
                id={input}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={demo.amount}
                onChange={(e) => demo.setAmount(e.target.value)}
                className={`${control.field} w-full pl-8 sm:w-36`}
              />
            </div>
            {/* The bright button is always the next thing to try: first pay, then repeat. */}
            <button type="submit" className={`${demo.paid ? control.other : control.main} ${buttonSize}`}>
              {demo.paid ? "New payment" : "Send"}
            </button>
            <button
              type="button"
              onClick={demo.retry}
              disabled={!demo.paid}
              className={`${demo.paid ? control.main : control.other} ${buttonSize}`}
            >
              Send same again
            </button>
          </form>
        }
        cover={<Flood state={view.flood} text={status?.text ?? ""} />}
      />
    </div>
  );
}

/** Both balances grow for a moment when they change, so the eye goes there. */
function Balance({ account, paise, commits }: { account: "A" | "B"; paise: number; commits: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useRef(commits);
  useEffect(() => {
    if (seen.current === commits) return;
    seen.current = commits;
    if (prefersReducedMotion()) return;
    ref.current!.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.5)", offset: 0.3 },
        { transform: "scale(1.5)", offset: 0.65 },
        { transform: "scale(1)" },
      ],
      { duration: ms.page, easing: cssEase.move },
    );
  }, [commits]);
  return (
    <p
      ref={ref}
      data-balance={account}
      className={`absolute bottom-0 tabular-nums sm:bottom-auto sm:top-[calc(50%+var(--dot)/2+0.75rem)] ${account === "A" ? "left-0 origin-left" : "right-0 origin-right"}`}
    >
      <span className="sr-only">Account {account}: </span>
      {formatRupees(paise)}
    </p>
  );
}

/** Crimson grows out of the blocked stop and fills the stage. It never takes a press. */
function Flood({ state, text }: { state: "off" | "open" | "closing"; text: string }) {
  const open = state === "open";
  const time = state === "off" ? 0 : open ? ms.flood : ms.settle;
  return (
    <div
      aria-hidden="true"
      data-flood={state}
      className={`pointer-events-none absolute -inset-x-(--bleed) -inset-y-3 z-20 overflow-hidden text-on-stop ${state === "off" ? "invisible" : ""}`}
    >
      <span
        className="absolute left-[calc(var(--bleed)+var(--dot)/2+(100%-2*var(--bleed)-var(--dot))*0.4)] top-[calc(0.75rem+2*var(--big)+var(--gap)+var(--scene)/2)] size-(--flood) rounded-full bg-stop"
        style={{ ...move(time), transform: `translate(-50%, -50%) scale(${open ? 1 : 0})` }}
      />
      {/* The words stay exactly where the large line says them. */}
      <p
        className="stage-line absolute left-(--bleed) top-3 font-heading font-semibold"
        style={{ ...move(open ? ms.flood : ms.quick, "opacity"), opacity: open ? 1 : 0 }}
      >
        {"\n"}Moved once.
      </p>
      <p
        className="stage-scene absolute inset-x-(--bleed) top-[calc(0.75rem+2*var(--big)+var(--gap))]"
        style={{ ...move(open ? ms.flood : ms.quick, "opacity"), opacity: open ? 1 : 0 }}
      >
        {tidy(text)}
      </p>
    </div>
  );
}
