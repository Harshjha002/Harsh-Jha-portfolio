"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import * as ledger from "@/lib/ledger";
import { formatRupees } from "@/lib/money";
import { ms, prefersReducedMotion, wait } from "@/lib/motion";

/*
 * The transfer simulation. A press while a transfer runs is the same request
 * again: the transfer finishes, then the repeat is blocked. A press during any
 * other run snaps that run to its end first, so nothing is lost, doubled or
 * reordered. It lives above the scene, so the book survives a change of project
 * and "How it works" can show it.
 */

type View = {
  /** The stop the token is at, and how long it takes to get there. */
  at: number;
  duration: number;
  hidden: boolean;
  passed: number;
  blocked: { stop: number; tone: "stopped" | "rejected" } | null;
  flood: "off" | "open" | "closing";
};

const REST: View = { at: 0, duration: 0, hidden: false, passed: 0, blocked: null, flood: "off" };

/** Two presses this close together are a double click, even when nothing is animated. */
const DOUBLE_CLICK_MS = 500;

type Run = {
  id: number;
  outcome: ledger.Outcome;
  /** The transfer is over and its result is shown. Only the token still has to leave. */
  done: boolean;
  /** The same request, sent again during the transfer. It plays next. */
  repeat: ledger.Outcome | null;
};

export type LedgerDemo = ReturnType<typeof useLedger>;

export function useLedger() {
  const [amount, setAmount] = useState("250");
  const [entries, setEntries] = useState<ledger.Entry[]>([]);
  const [rows, setRows] = useState<Record<number, ledger.RowState>>({});
  const [status, setStatus] = useState<ledger.Status | null>(null);
  const [view, setView] = useState(REST);
  /** Counts commits, so the balances can react to each one. */
  const [commits, setCommits] = useState(0);
  /** A transfer has finished, so there is a payment to repeat. */
  const [paid, setPaid] = useState(false);

  const book = useRef(ledger.emptyBook());
  const run = useRef<Run | null>(null);
  const runSeq = useRef(0);
  const sentAt = useRef(-Infinity);

  /** Snaps the current run, and the repeat waiting behind it, to the end state. */
  const finish = useCallback(() => {
    const current = run.current;
    if (!current) return;
    run.current = null;
    for (const outcome of [current.outcome, current.repeat]) {
      if (!outcome) continue;
      if (outcome.kind === "send") {
        setRows((r) => ({ ...r, [outcome.txn]: "posted" }));
        setPaid(true);
        setView({ ...REST, passed: ledger.ACCOUNT_B });
      } else {
        setView({ ...REST, passed: outcome.stopAt - 1, blocked: { stop: outcome.stopAt, tone: outcome.tone } });
      }
      setStatus(outcome.status);
    }
  }, []);

  /** Plays one outcome. Returns the repeat that has to play after it, if there is one. */
  const play = useCallback(
    async (outcome: ledger.Outcome): Promise<ledger.Outcome | null | void> => {
      const id = ++runSeq.current;
      const current: Run = { id, outcome, done: false, repeat: null };
      run.current = current;
      if (prefersReducedMotion()) return finish();

      const change = (next: Partial<View>) => setView((v) => ({ ...v, ...next }));
      /** Waits, then says whether this run is still the current one. */
      const after = async (duration: number) => {
        await wait(duration);
        return run.current?.id === id;
      };
      setView(REST);
      if (!(await after(40))) return;

      if (outcome.kind === "send") {
        setStatus({ tone: "info", text: `Sending ${formatRupees(outcome.paise)} from A to B…` });
        for (let stop = 1; stop <= ledger.ACCOUNT_B; stop++) {
          change({ at: stop, duration: ms.hop });
          if (!(await after(ms.hop))) return;
          change({ passed: stop });
          if (stop === ledger.WRITE) {
            setRows((r) => ({ ...r, [outcome.txn]: "pending" }));
            if (!(await after(ms.hop))) return;
            setRows((r) => ({ ...r, [outcome.txn]: "posted" })); // both balances change together
            setCommits((n) => n + 1);
            if (!(await after(ms.hop))) return;
          }
        }
        current.done = true;
        setPaid(true);
        setStatus(outcome.status);
        if (!(await after(ms.settle))) return;
        change({ hidden: true });
        if (!(await after(ms.quick))) return;
        run.current = null;
        change({ at: 0, duration: 0, hidden: false });
        return current.repeat;
      }

      // Stopped: up to the edge of that stop, and no further.
      for (let stop = 1; stop < outcome.stopAt; stop++) {
        change({ at: stop, duration: ms.hop });
        if (!(await after(ms.hop))) return;
        change({ passed: stop });
      }
      change({ at: outcome.stopAt - 0.5, duration: ms.hop });
      if (!(await after(ms.hop))) return;
      setStatus(outcome.status);
      change({ blocked: { stop: outcome.stopAt, tone: outcome.tone } });
      if (outcome.tone === "stopped") {
        change({ flood: "open" });
        if (!(await after(ms.flood + ms.read))) return;
        change({ flood: "closing" });
      }
      if (!(await after(ms.settle))) return;
      change({ at: 0, duration: ms.settle, flood: "off" });
      if (await after(ms.settle)) run.current = null;
    },
    [finish],
  );

  const start = useCallback(
    async (outcome: ledger.Outcome) => {
      const repeat = await play(outcome);
      if (repeat) void play(repeat);
    },
    [play],
  );

  /** During a transfer, any press is that same request again: same key, same amount. */
  const joinTransfer = useCallback(() => {
    const current = run.current;
    if (current?.outcome.kind !== "send" || current.done) return false;
    current.repeat = ledger.retry(book.current);
    return true;
  }, []);

  const retry = useCallback(() => {
    if (joinTransfer()) return;
    finish();
    const outcome = ledger.retry(book.current);
    if (outcome) void start(outcome);
  }, [finish, joinTransfer, start]);

  const send = useCallback(() => {
    if (joinTransfer()) return;
    if (performance.now() - sentAt.current < DOUBLE_CLICK_MS) return retry();
    finish();
    const { book: next, outcome } = ledger.send(book.current, amount);
    book.current = next;
    if (outcome.kind === "send") {
      sentAt.current = performance.now();
      // The rows are kept from now on. They show when the token reaches Write.
      setEntries(next.entries);
      setRows((r) => ({ ...r, [outcome.txn]: "reserved" }));
    }
    void start(outcome);
  }, [amount, finish, joinTransfer, retry, start]);

  /** Any press ends a blocked run at once. */
  const interrupt = useCallback(() => {
    if (run.current?.outcome.kind === "stop") finish();
  }, [finish]);

  return useMemo(
    () => ({ amount, setAmount, entries, rows, status, view, commits, paid, send, retry, finish, interrupt }),
    [amount, entries, rows, status, view, commits, paid, send, retry, finish, interrupt],
  );
}
