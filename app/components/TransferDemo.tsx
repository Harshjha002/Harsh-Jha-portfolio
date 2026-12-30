"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { cssEase, ms, prefersReducedMotion, wait } from "@/lib/motion";
import { formatRupees, parsePaise } from "@/lib/money";
import { revealOnSmallScreens } from "@/lib/reveal";
import { buttonStyles } from "./ui";

/*
 * A browser-only simulation of a double-entry transfer with an
 * idempotency key, drawn as a token travelling the request flow.
 *
 * Correctness first: every press is decided synchronously against the
 * book (a ref), exactly as a server would. The animation only shows the
 * result. A press during a run snaps that run to its end state first, so
 * nothing is lost, doubled or reordered. All money is integer paise.
 *
 * A blocked retry is the big moment: the crimson of its row floods the scene,
 * says "Moved once." and shrinks back into the row, which stays marked STOP
 * until the next run. A rejected request stops on an outlined row. Pending
 * rows are muted and tagged; written rows are full ink.
 */

type AccountId = "A" | "B";
type EntryType = "DEBIT" | "CREDIT";
type Entry = { txn: number; account: AccountId; type: EntryType; paise: number };
type RowState = "reserved" | "pending" | "posted";
type StepState = "idle" | "passed" | "stopped" | "rejected";
type Status = { tone: "ok" | "info" | "error"; text: string };
type Book = {
  entries: Entry[];
  processed: Record<string, number>; // key → txn
  last: { key: string; paise: number; txn: number } | null;
};
type Run =
  | { id: number; kind: "send"; txn: number; paise: number; status: Status }
  | { id: number; kind: "stop"; stopAt: number; tone: "stopped" | "rejected"; status: Status };

const OPENING: Record<AccountId, number> = { A: 500_000, B: 100_000 }; // ₹5,000.00 and ₹1,000.00

// Zero-based indexes into the flow (01–07).
const VALIDATE = 1;
const IDEMPOTENCY = 2;
const BALANCE = 4;
const WRITE = 5;
const COMMIT = 6;

const largeButton = "lg:min-h-14 lg:text-lg";

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

const shortKey = (key: string) => `${key.slice(0, 8)}…`;

const balanceOf = (entries: Entry[], account: AccountId) =>
  entries.reduce(
    (sum, e) => (e.account !== account ? sum : e.type === "CREDIT" ? sum + e.paise : sum - e.paise),
    OPENING[account],
  );

/** Counts a displayed number to its new value (whole paise each frame). */
function useCountUp(target: number, duration: number = ms.travel) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    const instant = prefersReducedMotion();
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = instant ? 1 : Math.min(1, (now - start) / duration);
      const value = p === 1 ? target : Math.round(from + (target - from) * (1 - (1 - p) ** 3));
      current.current = value;
      setShown(value);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return shown;
}

export default function TransferDemo({ flow }: { flow: string[] }) {
  const inputId = useId();
  const [amount, setAmount] = useState("250");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [rows, setRows] = useState<Record<number, RowState>>({});
  const [steps, setSteps] = useState<StepState[]>(() => flow.map(() => "idle"));
  const [hasSent, setHasSent] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  const book = useRef<Book>({ entries: [], processed: {}, last: null });
  const run = useRef<Run | null>(null);
  const runSeq = useRef(0);

  const railRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLSpanElement>(null);
  const slotRefs = useRef<(HTMLElement | null)[]>([]); // 0 = A, 1–7 = steps, 8 = B
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const tokenY = useRef(0);
  const ledgerRef = useRef<HTMLDivElement>(null);
  const balanceRefs = useRef<(HTMLElement | null)[]>([]);
  const floodRef = useRef<HTMLDivElement>(null);
  const floodTextRef = useRef<HTMLDivElement>(null);

  // Only committed (posted) rows count towards balances and totals.
  const posted = entries.filter((e) => rows[e.txn] === "posted");
  const balanceA = useCountUp(balanceOf(posted, "A"));
  const balanceB = useCountUp(balanceOf(posted, "B"));
  const totalDebits = posted.filter((e) => e.type === "DEBIT").reduce((s, e) => s + e.paise, 0);
  const totalCredits = posted.filter((e) => e.type === "CREDIT").reduce((s, e) => s + e.paise, 0);
  const shownDebits = useCountUp(totalDebits);
  const shownCredits = useCountUp(totalCredits);

  /* ── Token geometry ─────────────────────────────────── */

  const slotY = (slot: number) => {
    const rail = railRef.current!.getBoundingClientRect();
    const el = slotRefs.current[slot]!.getBoundingClientRect();
    return el.top - rail.top + el.height / 2 - tokenRef.current!.offsetHeight / 2;
  };

  const placeToken = (y: number) => {
    const token = tokenRef.current;
    if (!token) return;
    token.getAnimations().forEach((a) => a.cancel());
    token.style.transform = `translateY(${y}px)`;
    token.style.opacity = "1";
    tokenY.current = y;
  };

  const animateToken = async (keyframes: Keyframe[], duration: number, easing: string = cssEase.move) => {
    const token = tokenRef.current;
    if (!token) return;
    const anim = token.animate(keyframes, { duration, easing, fill: "forwards" });
    try {
      await anim.finished;
      const last = keyframes[keyframes.length - 1];
      if (last.transform) token.style.transform = String(last.transform);
      if (last.opacity !== undefined) token.style.opacity = String(last.opacity);
      anim.cancel();
    } catch {
      // Cancelled by a newer press; that press has already placed the token.
    }
  };

  const moveTo = async (y: number, duration: number = ms.hop) => {
    const from = tokenY.current;
    tokenY.current = y;
    await animateToken([{ transform: `translateY(${from}px)` }, { transform: `translateY(${y}px)` }], duration);
  };

  // Keep the resting token on Account A when the layout changes.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const observer = new ResizeObserver(() => {
      if (!run.current) placeToken(slotY(0));
    });
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  // Newest rows in view, inside the ledger box only.
  useEffect(() => {
    const box = ledgerRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [entries]);

  /* ── Big moments ────────────────────────────────────── */

  /** Both balances grow while they change, so the eye goes there. */
  const growBalances = () => {
    for (const balance of balanceRefs.current) {
      balance?.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.5)", offset: 0.3 },
          { transform: "scale(1.5)", offset: 0.65 },
          { transform: "scale(1)" },
        ],
        { duration: ms.page, easing: cssEase.move },
      );
    }
  };

  /** The blocked row floods the scene, holds, then shrinks back into the row. */
  const flood = async (alive: () => boolean) => {
    const sheet = floodRef.current!;
    const text = floodTextRef.current!;
    const area = sheet.getBoundingClientRect();
    const row = stepRefs.current[IDEMPOTENCY]!.firstElementChild!.getBoundingClientRect();
    const fromRow = `inset(${row.top - area.top}px ${area.right - row.right}px ${area.bottom - row.bottom}px ${row.left - area.left}px round 4px)`;
    const everywhere = "inset(0px 0px 0px 0px round 0px)";

    // The words sit in the middle of the part of the scene that is on screen.
    const header = document.querySelector("header");
    const covered = header && getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
    const top = Math.max(0, covered - area.top);
    const bottom = Math.min(area.height, window.innerHeight - area.top);
    text.style.top = `${top}px`;
    text.style.height = `${Math.max(0, bottom - top)}px`;
    text.style.transformOrigin = `${row.right - area.left - 40}px ${row.top + row.height / 2 - area.top - top}px`;

    sheet.style.visibility = "visible";
    const play = async (target: HTMLElement, frames: Keyframe[], duration: number, easing: string) => {
      await target.animate(frames, { duration, easing, fill: "forwards" }).finished.catch(() => {});
    };
    await play(sheet, [{ clipPath: fromRow }, { clipPath: everywhere }], ms.flood, cssEase.move);
    if (!alive()) return;
    await wait(ms.read);
    if (!alive()) return;
    void play(
      text,
      [
        { transform: "scale(1)", opacity: 1 },
        { opacity: 1, offset: 0.6 },
        { transform: "scale(0.08)", opacity: 0 },
      ],
      ms.settle,
      cssEase.turn,
    );
    await play(sheet, [{ clipPath: everywhere }, { clipPath: fromRow }], ms.settle, cssEase.turn);
    if (alive()) endBigMoments();
  };

  /** Ends both big moments at once, wherever they are. */
  const endBigMoments = () => {
    for (const el of [floodRef.current, floodTextRef.current, ...balanceRefs.current]) {
      el?.getAnimations().forEach((animation) => animation.cancel());
    }
    if (floodRef.current) floodRef.current.style.visibility = "hidden";
  };

  /* ── Runs ───────────────────────────────────────────── */

  const lightUpTo = (count: number, last?: StepState) =>
    flow.map((_, i): StepState => (i < count ? "passed" : i === count && last ? last : "idle"));

  /** Snap the current run to its end state. */
  const finishCurrent = () => {
    const current = run.current;
    if (!current) return;
    run.current = null;
    endBigMoments();
    if (current.kind === "send") {
      setRows((r) => ({ ...r, [current.txn]: "posted" }));
      setSteps(lightUpTo(flow.length));
    } else {
      setSteps(lightUpTo(current.stopAt, current.tone));
    }
    setStatus(current.status);
    placeToken(slotY(0));
  };

  // Animations play only on screen: leaving mid-run shows the result.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) finishCurrent();
    });
    observer.observe(railRef.current!);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finishCurrent only uses refs and setters
  }, []);

  const play = async (next: Run) => {
    run.current = next;
    const alive = () => run.current?.id === next.id;
    setSteps(flow.map(() => "idle"));

    if (prefersReducedMotion()) {
      finishCurrent(); // shows the end state, no movement
      return;
    }
    revealOnSmallScreens(statusRef.current!, railRef.current!);
    placeToken(slotY(0));

    if (next.kind === "send") {
      setStatus({ tone: "info", text: `Sending ${formatRupees(next.paise)} from A to B…` });
      for (let step = 0; step < flow.length; step++) {
        await moveTo(slotY(step + 1));
        if (!alive()) return;
        setSteps(lightUpTo(step + 1));
        if (step === WRITE) {
          setRows((r) => ({ ...r, [next.txn]: "pending" }));
          await wait(280);
        } else if (step === COMMIT) {
          setRows((r) => ({ ...r, [next.txn]: "posted" })); // both balances change together
          growBalances();
          await wait(320);
        }
        if (!alive()) return;
      }
      await moveTo(slotY(8));
      if (!alive()) return;
      setStatus(next.status);
      await wait(600);
      if (!alive()) return;
      await animateToken([{ opacity: 1 }, { opacity: 0 }], ms.quick);
      if (!alive()) return;
      run.current = null;
      tokenY.current = slotY(0);
      await animateToken(
        [
          { transform: `translateY(${tokenY.current}px)`, opacity: 0 },
          { transform: `translateY(${tokenY.current}px)`, opacity: 1 },
        ],
        ms.quick,
      );
      return;
    }

    // Stop runs: travel to the step before the stop, bump into it, return.
    for (let step = 0; step < next.stopAt; step++) {
      await moveTo(slotY(step + 1));
      if (!alive()) return;
      setSteps(lightUpTo(step + 1));
    }
    const rail = railRef.current!.getBoundingClientRect();
    const wall = stepRefs.current[next.stopAt]!.getBoundingClientRect().top - rail.top - tokenRef.current!.offsetHeight;
    setSteps(lightUpTo(next.stopAt, next.tone));
    const from = tokenY.current;
    tokenY.current = wall - 6;
    const bump = animateToken(
      [
        { transform: `translateY(${from}px)`, offset: 0, easing: "cubic-bezier(.5,0,1,.5)" },
        { transform: `translateY(${wall + 2}px)`, offset: 0.45, easing: "cubic-bezier(0,.5,.5,1)" },
        { transform: `translateY(${wall - 14}px)`, offset: 0.75, easing: "ease-in-out" },
        { transform: `translateY(${wall - 6}px)`, offset: 1 },
      ],
      ms.bump,
      "linear",
    );
    if (next.tone === "stopped") {
      await wait(ms.bump * 0.45); // the moment it hits
      if (!alive()) return;
      setStatus(next.status);
      await flood(alive);
    } else {
      await bump;
      if (!alive()) return;
      setStatus(next.status);
      await wait(450);
    }
    if (!alive()) return;
    await moveTo(slotY(0), 520);
    if (alive()) run.current = null;
  };

  /* ── Presses: decided here, synchronously ───────────── */

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    finishCurrent();
    const id = ++runSeq.current;
    const b = book.current;
    const paise = parsePaise(amount);

    if (paise === null) {
      void play({
        id,
        kind: "stop",
        stopAt: VALIDATE,
        tone: "rejected",
        status: { tone: "error", text: "Enter a positive amount with up to 2 decimals, e.g. 250 or 99.50." },
      });
      return;
    }
    const available = balanceOf(b.entries, "A");
    if (paise > available) {
      void play({
        id,
        kind: "stop",
        stopAt: BALANCE,
        tone: "rejected",
        status: { tone: "error", text: `Rejected: Account A only has ${formatRupees(available)}. Nothing written.` },
      });
      return;
    }

    const key = newKey();
    const txn = (b.last?.txn ?? 0) + 1;
    b.entries = [
      ...b.entries,
      { txn, account: "A", type: "DEBIT", paise },
      { txn, account: "B", type: "CREDIT", paise },
    ];
    b.processed = { ...b.processed, [key]: txn };
    b.last = { key, paise, txn };

    // Reserve the rows now (no shift later); they appear at step 06.
    setEntries(b.entries);
    setRows((r) => ({ ...r, [txn]: "reserved" }));
    setHasSent(true);
    void play({
      id,
      kind: "send",
      txn,
      paise,
      status: { tone: "ok", text: `Transfer ${txn} written: ${formatRupees(paise)} from A to B, key ${shortKey(key)}` },
    });
  }

  function retry() {
    finishCurrent();
    const last = book.current.last;
    if (!last) return;
    // Repeats the last successful request with its original key and amount.
    // The server looks the key up before doing any work.
    const txn = book.current.processed[last.key];
    if (txn === undefined) return;
    void play({
      id: ++runSeq.current,
      kind: "stop",
      stopAt: IDEMPOTENCY,
      tone: "stopped",
      status: {
        tone: "info",
        text: `Already done. Nothing moved twice. Key ${shortKey(last.key)} returned transfer ${txn}.`,
      },
    });
  }

  const statusColor = status?.tone === "error" ? "font-medium text-ink" : "text-ink";

  /* ── View ───────────────────────────────────────────── */

  return (
    // Any press ends a big moment at once. A press on a button also does its job.
    <div
      onPointerDownCapture={() => run.current?.kind === "stop" && finishCurrent()}
      onKeyDownCapture={(e) => e.key === "Escape" && finishCurrent()}
      className="relative isolate grid gap-x-12 gap-y-5 [--token:2.25rem] lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:text-lg lg:[--token:3.5rem] short:gap-y-3 short:[--token:3rem]"
    >
      {/* Controls (mobile: first) */}
      <div className="lg:col-start-2 lg:row-start-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-3">
          <h3 className="font-semibold">Try a transfer</h3>
          <p className="font-mono text-muted">Simulation, runs in your browser</p>
        </div>
        <form onSubmit={send} className="mt-4 space-y-3" noValidate>
          <label htmlFor={inputId} className="block font-medium">
            Amount to send from A to B (₹)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={inputId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-11 w-28 rounded-[4px] max-sm:grow border border-ink bg-paper px-3 font-mono lg:min-h-14"
            />
            <button type="submit" className={`${buttonStyles.primary} ${largeButton}`}>
              Send transfer
            </button>
            <button
              type="button"
              onClick={retry}
              disabled={!hasSent}
              className={`${buttonStyles.secondary} ${largeButton} max-sm:w-full disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent disabled:hover:text-muted`}
            >
              Retry same request
            </button>
          </div>
        </form>
      </div>

      {/* One message area with a fixed height (two lines), so nothing moves. */}
      <p
        ref={statusRef}
        role="status"
        aria-live="polite"
        className={`h-12 overflow-hidden leading-6 lg:h-14 lg:leading-7 lg:col-start-2 lg:row-start-2 ${status ? statusColor : "text-muted"}`}
      >
        {status?.text ?? "Each transfer gets a new key. Send one, then retry it."}
      </p>

      {/* Request path with the token */}
      <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-semibold">Request path</h3>
          <p className="text-muted">POST /v1/api/transaction, in order.</p>
        </div>

        <div ref={railRef} className="relative mt-5 short:mt-3">
          <span
            aria-hidden="true"
            className="absolute bottom-[calc(var(--token)/2)] left-[calc(var(--token)/2-1px)] top-[calc(var(--token)/2)] w-0.5 bg-line lg:left-[calc(var(--token)/2-2px)] lg:w-1"
          />

          <Account label="Account A" paise={balanceA} slotRef={(el) => {
              slotRefs.current[0] = el;
            }} balanceRef={(el) => {
              balanceRefs.current[0] = el;
            }} />

          <ol aria-label="Request flow" className="my-2">
            {flow.map((step, i) => {
              const state = steps[i];
              const lit = state !== "idle";
              return (
                <li
                  key={step}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  className={`relative flex items-start gap-3 py-1 leading-6 lg:gap-4 lg:py-2 lg:leading-7 short:py-1.5 ${
                    state === "stopped" ? "text-on-stop" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 -right-1 left-0 rounded-[4px] bg-stop transition-opacity ${
                      state === "stopped" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 -right-1 left-0 rounded-[4px] border-2 border-ink bg-panel transition-opacity ${
                      state === "rejected" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    ref={(el) => {
                      slotRefs.current[i + 1] = el;
                    }}
                    aria-hidden="true"
                    className="relative flex h-6 w-(--token) shrink-0 items-center justify-center lg:h-7"
                  >
                    <span
                      className={`h-2.5 w-2.5 border lg:h-3.5 lg:w-3.5 ${state === "stopped" ? "border-on-stop bg-on-stop" : "border-muted bg-panel"}`}
                    />
                    <span
                      className={`absolute h-2.5 w-2.5 bg-ink lg:h-3.5 lg:w-3.5 transition-opacity ${
                        lit && state === "passed" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </span>
                  <span className={`relative font-mono ${lit ? "" : "text-muted"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative">{step}</span>
                  {i === IDEMPOTENCY && (
                    // Always takes its space, so nothing moves when it shows.
                    <span
                      aria-hidden="true"
                      className={`relative ml-auto pr-2 font-mono transition-opacity ${state === "stopped" ? "" : "opacity-0"}`}
                    >
                      STOP
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          <Account label="Account B" paise={balanceB} slotRef={(el) => {
              slotRefs.current[8] = el;
            }} balanceRef={(el) => {
              balanceRefs.current[1] = el;
            }} />

          <span
            ref={tokenRef}
            aria-hidden="true"
            className="absolute left-0 top-0 z-10 flex h-(--token) w-(--token) items-center justify-center rounded-full bg-ink font-sans text-lg font-medium text-paper will-change-transform lg:text-[1.75rem]"
          >
            ₹
          </span>
        </div>
        <p className="mt-4 text-muted short:mt-3">If any step inside the transaction fails, nothing is written.</p>
      </div>

      {/* Ledger */}
      {/* A fixed height, so the panel never grows under the visitor. On wide
          screens it takes exactly the height the request path leaves. */}
      {entries.length === 0 ? (
        <p className="flex h-[19rem] items-center font-heading text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.035em] lg:col-start-2 lg:row-start-3 lg:h-auto lg:text-6xl short:text-5xl">
          Press Send. Then try to pay twice.
        </p>
      ) : (
      <div
        ref={ledgerRef}
        role="region"
        aria-label="Ledger"
        tabIndex={0}
        className="h-[19rem] overflow-y-auto lg:col-start-2 lg:row-start-3 lg:h-0 lg:min-h-full"
      >
        <table className="w-full border-separate border-spacing-0 font-mono">
          <caption className="sr-only">Ledger entries for this simulation</caption>
          <thead>
            <tr className="text-left text-muted *:sticky *:top-0 *:border-b *:border-ink *:bg-panel *:py-2 *:font-normal">
              <th scope="col" className="w-20 pr-2">#</th>
              <th scope="col" className="pr-2">Account</th>
              <th scope="col" className="pr-2">Type</th>
              <th scope="col" className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => {
                const state = rows[e.txn] ?? "posted";
                const look =
                  state === "reserved"
                    ? "invisible translate-y-1.5 opacity-0"
                    : state === "pending"
                      ? "text-muted"
                      : "";
                return (
                  <tr
                    key={`${e.txn}-${e.type}`}
                    className={`transition-[opacity,transform] *:py-2 ${look} ${
                      e.type === "CREDIT" ? "*:border-b *:border-line" : ""
                    }`}
                  >
                    <td className="pr-2 text-muted">
                      {e.type !== "DEBIT" ? (
                        ""
                      ) : state === "pending" ? (
                        <span className="border-b border-dashed border-muted">Pending</span>
                      ) : (
                        e.txn
                      )}
                    </td>
                    <td className="pr-2">
                      <span className="max-sm:sr-only">Account </span>
                      {e.account}
                    </td>
                    <td className="pr-2">{e.type}</td>
                    <td className="text-right tabular-nums">{formatRupees(e.paise)}</td>
                  </tr>
                );
              })}
          </tbody>
          <tfoot className="sticky bottom-0 bg-panel">
            <tr className="*:border-t *:border-ink *:pt-2">
              <th scope="row" colSpan={3} className="text-left font-normal text-muted">
                Total debits
              </th>
              <td className="text-right tabular-nums">{formatRupees(shownDebits)}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={3} className="text-left font-normal text-muted">
                Total credits
              </th>
              <td className="text-right tabular-nums">{formatRupees(shownCredits)}</td>
            </tr>
            <tr>
              <td colSpan={4} className="pt-1">
                {totalDebits === totalCredits ? "Balanced: debits equal credits" : "Not balanced"}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      )}

      {/* The blocked retry, floating over the whole scene. It never takes a press. */}
      <div
        ref={floodRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute -inset-y-3 inset-x-[calc(50%-50vw)] z-20 bg-stop text-on-stop lg:-inset-y-5 short:-inset-y-2"
      >
        <div ref={floodTextRef} className="absolute inset-x-0 flex">
          <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-center gap-4 px-5 sm:px-8 lg:gap-8">
            <p className="flood-type font-heading font-semibold">{"Moved\nonce."}</p>
            <p>{status?.text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Account({
  label,
  paise,
  slotRef,
  balanceRef,
}: {
  label: string;
  paise: number;
  slotRef: (el: HTMLElement | null) => void;
  balanceRef: (el: HTMLElement | null) => void;
}) {
  return (
    <div className="relative flex items-center gap-3 lg:gap-4">
      <span
        ref={slotRef}
        aria-hidden="true"
        className="h-(--token) w-(--token) shrink-0 rounded-full border border-dashed border-muted bg-panel"
      />
      <p className="flex flex-1 items-baseline justify-between gap-x-3">
        <span className="text-muted">{label}</span>
        <span
          ref={balanceRef}
          className="origin-right font-heading text-2xl font-semibold tabular-nums tracking-[-0.02em] lg:text-4xl"
        >
          {formatRupees(paise)}
        </span>
      </p>
    </div>
  );
}
