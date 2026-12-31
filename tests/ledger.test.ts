import assert from "node:assert/strict";
import { test } from "node:test";
import { balanceOf, emptyBook, KEY_CHECK, LOCK, retry, send, totalOf, VALIDATE, type Book, type Outcome } from "../lib/ledger";

const OPENING = { A: 500_000, B: 100_000 };

/** Debits equal credits, for every transfer and in total, and both balances follow from them. */
function assertBalanced({ entries }: Book) {
  const debits = totalOf(entries, "DEBIT");
  assert.equal(debits, totalOf(entries, "CREDIT"));
  assert.equal(balanceOf(entries, "A"), OPENING.A - debits);
  assert.equal(balanceOf(entries, "B"), OPENING.B + debits);
  assert.ok(balanceOf(entries, "A") >= 0);
  assert.ok(entries.every((e) => Number.isSafeInteger(e.paise) && e.paise > 0));
  for (const txn of new Set(entries.map((e) => e.txn))) {
    const pair = entries.filter((e) => e.txn === txn);
    assert.deepEqual(pair.map((e) => [e.account, e.type]), [["A", "DEBIT"], ["B", "CREDIT"]]);
    assert.equal(pair[0].paise, pair[1].paise);
  }
}

/** Sends, and expects the transfer to go through. */
function pay(book: Book, amount: string): Book {
  const result = send(book, amount);
  assert.equal(result.outcome.kind, "send");
  return result.book;
}

/** Sends, and expects it to be refused at that stop with the book unchanged. */
function assertRejected(book: Book, amount: string, stopAt: number): Outcome {
  const before = structuredClone(book);
  const result = send(book, amount);
  assert.ok(result.outcome.kind === "stop", amount);
  assert.equal(result.outcome.tone, "rejected");
  assert.equal(result.outcome.stopAt, stopAt);
  assert.equal(result.outcome.status.tone, "error");
  assert.deepEqual(result.book, before);
  return result.outcome;
}

test("a normal transfer writes one debit and one credit", () => {
  const { book, outcome } = send(emptyBook(), "250");
  assert.deepEqual(book.entries, [
    { txn: 1, account: "A", type: "DEBIT", paise: 25_000 },
    { txn: 1, account: "B", type: "CREDIT", paise: 25_000 },
  ]);
  assert.equal(balanceOf(book.entries, "A"), 475_000);
  assert.equal(balanceOf(book.entries, "B"), 125_000);
  assert.equal(outcome.status.text, "Paid once: ₹250.00. Now send the same payment again.");
  assertBalanced(book);
});

test("a repeat has the same key, so nothing moves", () => {
  const book = pay(emptyBook(), "250");
  const before = structuredClone(book);
  for (let i = 0; i < 5; i++) {
    const outcome = retry(book);
    assert.ok(outcome?.kind === "stop");
    assert.equal(outcome.tone, "stopped");
    assert.equal(outcome.stopAt, KEY_CHECK);
    assert.equal(outcome.status.text, "Same key, so nothing moved. Still paid once.");
  }
  assert.deepEqual(book, before);
});

test("there is nothing to repeat before the first transfer", () => {
  assert.equal(retry(emptyBook()), null);
});

test("a new payment has a new key, even for the same amount", () => {
  const first = pay(emptyBook(), "250");
  const { book, outcome } = send(first, "250");
  assert.notEqual(book.last?.key, first.last?.key);
  assert.equal(Object.keys(book.processed).length, 2);
  assert.equal(book.entries.length, 4);
  assert.equal(balanceOf(book.entries, "A"), 450_000);
  assert.equal(outcome.status.text, "New payment, new key: ₹250.00 moved.");
  assertBalanced(book);
});

test("not enough money is refused, and nothing is written", () => {
  const outcome = assertRejected(emptyBook(), "5000.01", LOCK);
  assert.equal(outcome.status.text, "Rejected: Account A only has ₹5,000.00. Nothing written.");

  const empty = pay(emptyBook(), "5000"); // The whole balance is allowed.
  assert.equal(balanceOf(empty.entries, "A"), 0);
  assertRejected(empty, "0.01", LOCK);
  assertBalanced(empty);
});

test("bad amounts are refused, and nothing is written", () => {
  const book = pay(emptyBook(), "250");
  for (const amount of ["", " ", "0", "-5", "1.234", "abc", "1,000", "1e3"]) assertRejected(book, amount, VALIDATE);
  assert.equal(retry(book)?.kind, "stop"); // The last good payment can still be repeated.
});

test("debits always equal credits, whatever is pressed", () => {
  const amounts = ["99.99", "0.01", "250", "0", "33.33", "1.234", "1200.10", "999999", "0.07"];
  let book = emptyBook();
  let refused = 0;
  for (let i = 0; i < 300; i++) {
    const result = send(book, amounts[i % amounts.length]);
    if (result.outcome.kind === "stop") refused++;
    book = result.book;
    retry(book);
    assertBalanced(book);
  }
  assert.ok(book.entries.length > 20 && refused > 60); // Both kinds really happened.
});
