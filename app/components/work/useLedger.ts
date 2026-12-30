"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import * as ledger from "@/lib/ledger";
import { formatRupees } from "@/lib/money";
import { ms, prefersReducedMotion, wait } from "@/lib/motion";

/*
 * The transfer simulation. A press during a run snaps that run to its end
 * first, so nothing is lost, doubled or reordered. It lives above the scene,
 * so the book survives a change of project and "How it works" can show it.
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

export type LedgerDemo = ReturnType<typeof useLedger>;

export function useLedger() {
  const [amount, setAmount] = useState("250");
  const [entries, setEntries] = useState<ledger.Entry[]>([]);
  const [rows, setRows] = useState<Record<number, ledger.RowState>>({});
  const [status, setStatus] = useState<ledger.Status | null>(null);
  const [view, setView] = useState(REST);
  /** Counts commits, so the balances can react to each one. */
  const [commits, setCommits] = useState(0);

  const book = useRef(ledger.emptyBook());
  const run = useRef<{ id: number; outcome: ledger.Outcome } | null>(null);
  const runSeq = useRef(0);

  /** Snaps the current run to its end state. */
  const finish = useCallback(() => {
    const current = run.current;
    if (!current) return;
    run.current = null;
    const { outcome } = current;
    if (outcome.kind === "send") {
      setRows((r) => ({ ...r, [outcome.txn]: "posted" }));
      setView({ ...REST, passed: ledger.ACCOUNT_B });
    } else {
      setView({ ...REST, passed: outcome.stopAt - 1, blocked: { stop: outcome.stopAt, tone: outcome.tone } });
    }
    setStatus(outcome.status);
  }, []);

  const play = useCallback(
    async (outcome: ledger.Outcome) => {
      const id = ++runSeq.current;
      run.current = { id, outcome };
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
        setStatus(outcome.status);
        if (!(await after(ms.settle))) return;
        change({ hidden: true });
        if (!(await after(ms.quick))) return;
        run.current = null;
        change({ at: 0, duration: 0, hidden: false });
        return;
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

  const send = useCallback(() => {
    finish();
    const { book: next, outcome } = ledger.send(book.current, amount);
    book.current = next;
    if (outcome.kind === "send") {
      // The rows are kept from now on. They show when the token reaches Write.
      setEntries(next.entries);
      setRows((r) => ({ ...r, [outcome.txn]: "reserved" }));
    }
    void play(outcome);
  }, [amount, finish, play]);

  const retry = useCallback(() => {
    finish();
    const outcome = ledger.retry(book.current);
    if (outcome) void play(outcome);
  }, [finish, play]);

  /** Any press ends a blocked run at once. */
  const interrupt = useCallback(() => {
    if (run.current?.outcome.kind === "stop") finish();
  }, [finish]);

  return useMemo(
    () => ({ amount, setAmount, entries, rows, status, view, commits, send, retry, finish, interrupt }),
    [amount, entries, rows, status, view, commits, send, retry, finish, interrupt],
  );
}
