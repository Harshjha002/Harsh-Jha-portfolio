import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmount, formatRupees, parsePaise } from "../lib/money";

test("reads rupees as whole paise", () => {
  const amounts: [string, number][] = [
    ["250", 25_000],
    ["250.5", 25_050],
    ["99.99", 9_999],
    ["0.01", 1],
    ["0.29", 29], // 0.29 * 100 is 28.999… with decimals
    [" 40 ", 4_000],
    ["9999999.99", 999_999_999],
  ];
  for (const [text, paise] of amounts) assert.equal(parsePaise(text), paise, text);
});

test("refuses bad amounts", () => {
  for (const text of ["", " ", "0", "0.00", "-5", "+5", "1.234", "1.", ".5", "1,000", "1e3", "abc", "₹5", "5 0", "10000000", "NaN", "Infinity"]) {
    assert.equal(parsePaise(text), null, JSON.stringify(text));
  }
});

test("shows paise as rupees, grouped the Indian way", () => {
  assert.equal(formatAmount(0), "0.00");
  assert.equal(formatAmount(5), "0.05");
  assert.equal(formatAmount(-25_050), "-250.50");
  assert.equal(formatRupees(500_000), "₹5,000.00");
  assert.equal(formatRupees(12_345_678), "₹1,23,456.78");
});

test("what is shown reads back as the same amount", () => {
  for (let paise = 1; paise <= 20_000; paise++) assert.equal(parsePaise(formatAmount(paise).replaceAll(",", "")), paise);
});
