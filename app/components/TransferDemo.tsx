"use client";

import { useId, useState } from "react";
import { buttonStyles } from "./ui";

/*
 * A browser-only simulation of a double-entry transfer with an
 * idempotency key. All money is integer paise; no floating point.
 */

type AccountId = "A" | "B";
type EntryType = "DEBIT" | "CREDIT";

type Entry = {
  txn: number;
  account: AccountId;
  type: EntryType;
  paise: number;
};

type Request = { key: string; paise: number; txn: number };

const OPENING: Record<AccountId, number> = { A: 500_000, B: 100_000 }; // ₹5,000.00 and ₹1,000.00
const AMOUNT_PATTERN = /^\d{1,7}(\.\d{1,2})?$/;

/** "250.5" → 25050. Returns null for anything that isn't a positive amount with ≤2 decimals. */
function parsePaise(input: string): number | null {
  const value = input.trim();
  if (!AMOUNT_PATTERN.test(value)) return null;
  const [rupees, fraction = ""] = value.split(".");
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
  return paise > 0 ? paise : null;
}

/** 25050 → "₹250.50", grouped Indian style. Integer maths only. */
function formatRupees(paise: number): string {
  const rupees = Math.floor(paise / 100).toLocaleString("en-IN");
  const rest = String(paise % 100).padStart(2, "0");
  return `₹${rupees}.${rest}`;
}

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

const shortKey = (key: string) => `${key.slice(0, 8)}…`;

export default function TransferDemo() {
  const inputId = useId();
  const [amount, setAmount] = useState("250");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [processed, setProcessed] = useState<Record<string, number>>({}); // key → txn
  const [lastSuccess, setLastSuccess] = useState<Request | null>(null);
  const [status, setStatus] = useState<{ tone: "ok" | "info" | "error"; text: string } | null>(null);

  const balance = (account: AccountId) =>
    entries.reduce(
      (sum, e) => (e.account !== account ? sum : e.type === "CREDIT" ? sum + e.paise : sum - e.paise),
      OPENING[account],
    );

  const totalDebits = entries.filter((e) => e.type === "DEBIT").reduce((s, e) => s + e.paise, 0);
  const totalCredits = entries.filter((e) => e.type === "CREDIT").reduce((s, e) => s + e.paise, 0);

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const paise = parsePaise(amount);
    if (paise === null) {
      setStatus({ tone: "error", text: "Enter a positive amount with up to 2 decimals, e.g. 250 or 99.50." });
      return;
    }
    if (paise > balance("A")) {
      setStatus({
        tone: "error",
        text: `Rejected: Account A only has ${formatRupees(balance("A"))}. Nothing written.`,
      });
      return;
    }

    const key = newKey();
    const txn = (lastSuccess?.txn ?? 0) + 1;
    setEntries((prev) => [
      ...prev,
      { txn, account: "A", type: "DEBIT", paise },
      { txn, account: "B", type: "CREDIT", paise },
    ]);
    setProcessed((prev) => ({ ...prev, [key]: txn }));
    setLastSuccess({ key, paise, txn });
    setStatus({
      tone: "ok",
      text: `Transfer ${txn} written: ${formatRupees(paise)} from A to B, key ${shortKey(key)}`,
    });
  }

  function retry() {
    if (!lastSuccess) return;
    // Repeats the last successful request with its original key and amount.
    // A real server looks the key up before doing any work.
    if (processed[lastSuccess.key] !== undefined) {
      setStatus({ tone: "info", text: "Same key, so no new rows. Original result returned." });
    }
  }

  const statusColor =
    status?.tone === "error" ? "font-medium text-ink" : status?.tone === "ok" ? "text-accent" : "text-ink";

  return (
    <div className="border border-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink px-4 py-3">
        <h3 className="font-heading text-lg font-semibold">Try a transfer</h3>
        <p className="font-mono text-sm text-muted">Simulation, runs in your browser</p>
      </div>

      <div className="space-y-5 p-4">
        {/* Balances */}
        <dl className="grid grid-cols-2 gap-3 font-mono text-sm">
          {(["A", "B"] as const).map((account) => (
            <div key={account} className="border-b border-line pb-2">
              <dt className="text-muted">Account {account}</dt>
              <dd className="mt-1 text-base text-ink">{formatRupees(balance(account))}</dd>
            </div>
          ))}
        </dl>

        {/* Controls */}
        <form onSubmit={send} className="space-y-3" noValidate>
          <label htmlFor={inputId} className="block text-sm font-medium">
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
              className="min-h-11 w-32 rounded-[4px] border border-ink bg-paper px-3 font-mono text-base"
            />
            <button type="submit" className={buttonStyles.primary}>
              Send transfer
            </button>
            <button
              type="button"
              onClick={retry}
              disabled={!lastSuccess}
              className={`${buttonStyles.secondary} disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent disabled:hover:text-muted`}
            >
              Retry same request
            </button>
          </div>
        </form>

        {/* One message area with a fixed height (two lines), so the table never moves. */}
        <p
          role="status"
          aria-live="polite"
          className={`h-12 overflow-hidden text-sm leading-6 ${status ? statusColor : "text-muted"}`}
        >
          {status?.text ?? "Each transfer gets a new key. Send one, then retry it."}
        </p>

        {/* Ledger */}
        <table className="w-full border-collapse font-mono text-sm">
          <caption className="sr-only">Ledger entries for this simulation</caption>
          <thead>
            <tr className="border-b border-ink text-left text-muted">
              <th scope="col" className="w-8 py-2 pr-2 font-normal">#</th>
              <th scope="col" className="py-2 pr-2 font-normal">Account</th>
              <th scope="col" className="py-2 pr-2 font-normal">Type</th>
              <th scope="col" className="py-2 text-right font-normal">Amount</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-5 font-sans text-muted">
                  Send a transfer to see both sides of the entry.
                </td>
              </tr>
            ) : (
              entries.map((e, i) => (
                <tr
                  key={`${e.txn}-${e.type}`}
                  className={e.type === "CREDIT" || i === entries.length - 1 ? "border-b border-line" : ""}
                >
                  <td className="py-2 pr-2 text-muted">{e.type === "DEBIT" ? e.txn : ""}</td>
                  <td className="py-2 pr-2">Account {e.account}</td>
                  <td className={`py-2 pr-2 ${e.type === "CREDIT" ? "text-accent" : ""}`}>{e.type}</td>
                  <td className="py-2 text-right tabular-nums">{formatRupees(e.paise)}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-ink">
              <th scope="row" colSpan={3} className="pt-2 text-left font-normal text-muted">
                Total debits
              </th>
              <td className="pt-2 text-right tabular-nums">{formatRupees(totalDebits)}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={3} className="text-left font-normal text-muted">
                Total credits
              </th>
              <td className="text-right tabular-nums">{formatRupees(totalCredits)}</td>
            </tr>
            <tr>
              <td colSpan={4} className="pt-2 text-accent">
                {totalDebits === totalCredits ? "Balanced: debits equal credits" : "Not balanced"}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
