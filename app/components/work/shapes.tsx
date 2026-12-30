import type { ReactNode } from "react";
import { cssEase, ms } from "@/lib/motion";

/*
 * What every scene is drawn from: one line, one mover, one stop, one thickness.
 * They move with transform and opacity only, and measure nothing.
 */

export const move = (duration: number = ms.travel, property = "transform") => ({
  transition: duration ? `${property} ${duration}ms ${cssEase.move}` : "none",
});

export const fade = (on: boolean) => `transition-opacity ${on ? "opacity-100" : "opacity-0"}`;

/** The one line. The bright part slides in from the left, up to the same place a token would be. */
export function Line({ to, duration }: { to: string; duration?: number }) {
  return (
    <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden bg-muted">
      <span className="absolute inset-0 bg-ink" style={{ ...move(duration), transform: `translateX(calc(${to} - 100%))` }} />
    </span>
  );
}

/** The one mover. `at` is a share of the line it is placed in, such as "40%". */
export function Token({ at, duration, hidden = false, children }: { at: string; duration?: number; hidden?: boolean; children?: ReactNode }) {
  return (
    <span data-token className="absolute inset-x-0 top-1/2" style={{ ...move(duration), transform: `translateX(${at})` }}>
      <span
        className={`absolute grid size-(--dot) -translate-1/2 place-items-center rounded-full bg-ink text-paper ${fade(!hidden)}`}
      >
        {children}
      </span>
    </span>
  );
}

export type Tone = "idle" | "on" | "full" | "blocked" | "rejected";

/** The one stop: a ring that fills. Crimson, with a cross, where something is stopped. */
export function Stop({ tone, size = "size-(--dot)", children }: { tone: Tone; size?: string; children?: ReactNode }) {
  const fill = (on: boolean) => ({ ...move(ms.flood), transform: `scale(${on ? 1 : 0})` });
  return (
    <span
      data-tone={tone}
      className={`relative grid shrink-0 place-items-center rounded-full border-4 bg-panel ${size} ${tone === "idle" ? "border-muted" : tone === "blocked" ? "border-stop" : "border-ink"}`}
    >
      <span className="absolute -inset-1 rounded-full bg-ink" style={fill(tone === "full")} />
      <span className="absolute -inset-1 rounded-full bg-stop" style={fill(tone === "blocked")} />
      <span className={`relative ${tone === "full" ? "text-paper" : ""}`}>{children}</span>
      {(tone === "blocked" || tone === "rejected") && <Cross className={tone === "blocked" ? "bg-on-stop" : "bg-ink"} />}
    </span>
  );
}

function Cross({ className }: { className: string }) {
  return (
    <span className="absolute inset-0 grid place-items-center *:[grid-area:1/1]">
      <span className={`h-1 w-2/5 rotate-45 ${className}`} />
      <span className={`h-1 w-2/5 -rotate-45 ${className}`} />
    </span>
  );
}

const button =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-[4px] border border-ink px-5 font-medium sm:h-12 disabled:cursor-not-allowed disabled:border-muted disabled:text-muted";

export const control = {
  main: `${button} bg-ink text-paper hover:opacity-90`,
  other: `${button} not-disabled:hover:bg-ink not-disabled:hover:text-paper`,
  field: "h-11 rounded-[4px] border border-ink bg-panel px-3 sm:h-12",
};
