import { formatRupees, parsePaise } from "./money";

/**
 * The rules of the transfer simulation: double entry, with an idempotency key.
 * Every press is decided here, synchronously, exactly as a server would. The
 * animation only shows the result. All money is integer paise.
 */

export type AccountId = "A" | "B";
export type EntryType = "DEBIT" | "CREDIT";
export type Entry = { txn: number; account: AccountId; type: EntryType; paise: number };
/** Reserved: accepted, not shown yet. Pending: written, not committed. */
export type RowState = "reserved" | "pending" | "posted";
export type Status = { tone: "ok" | "info" | "error"; text: string };
export type Book = {
  entries: Entry[];
  processed: Record<string, number>; // key → txn
  last: { key: string; paise: number; txn: number } | null;
};

/** The path, simplified from the seven real steps. */
export const stops = ["A", "Validate", "Key check", "Lock", "Write", "B"] as const;
export const VALIDATE = 1;
export const KEY_CHECK = 2;
export const LOCK = 3; // The balance is checked while the sender is locked.
export const WRITE = 4;
export const ACCOUNT_B = 5;

export type Outcome =
  | { kind: "send"; txn: number; paise: number; status: Status }
  | { kind: "stop"; stopAt: number; tone: "stopped" | "rejected"; status: Status };

const OPENING: Record<AccountId, number> = { A: 500_000, B: 100_000 }; // ₹5,000.00 and ₹1,000.00

export const emptyBook = (): Book => ({ entries: [], processed: {}, last: null });

export const balanceOf = (entries: Entry[], account: AccountId) =>
  entries.reduce(
    (sum, e) => (e.account !== account ? sum : e.type === "CREDIT" ? sum + e.paise : sum - e.paise),
    OPENING[account],
  );

export const totalOf = (entries: Entry[], type: EntryType) =>
  entries.reduce((sum, e) => (e.type === type ? sum + e.paise : sum), 0);

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

const shortKey = (key: string) => `${key.slice(0, 8)}…`;

/** A new request with a new key. Returns the next book and what happened. */
export function send(book: Book, amount: string): { book: Book; outcome: Outcome } {
  const paise = parsePaise(amount);
  if (paise === null) {
    const text = "Enter a positive amount with up to 2 decimals, e.g. 250 or 99.50.";
    return { book, outcome: { kind: "stop", stopAt: VALIDATE, tone: "rejected", status: { tone: "error", text } } };
  }
  const available = balanceOf(book.entries, "A");
  if (paise > available) {
    const text = `Rejected: Account A only has ${formatRupees(available)}. Nothing written.`;
    return { book, outcome: { kind: "stop", stopAt: LOCK, tone: "rejected", status: { tone: "error", text } } };
  }

  const key = newKey();
  const txn = (book.last?.txn ?? 0) + 1;
  return {
    book: {
      entries: [
        ...book.entries,
        { txn, account: "A", type: "DEBIT", paise },
        { txn, account: "B", type: "CREDIT", paise },
      ],
      processed: { ...book.processed, [key]: txn },
      last: { key, paise, txn },
    },
    outcome: {
      kind: "send",
      txn,
      paise,
      status: { tone: "ok", text: `Transfer ${txn} written: ${formatRupees(paise)} from A to B, key ${shortKey(key)}` },
    },
  };
}

/**
 * Repeats the last successful request with its original key and amount. The
 * key is looked up before any work, so the book can't change.
 */
export function retry(book: Book): Outcome | null {
  const { last } = book;
  if (!last) return null;
  const txn = book.processed[last.key];
  if (txn === undefined) return null;
  const text = `Already done. Nothing moved twice. Key ${shortKey(last.key)} returned transfer ${txn}.`;
  return { kind: "stop", stopAt: KEY_CHECK, tone: "stopped", status: { tone: "info", text } };
}
