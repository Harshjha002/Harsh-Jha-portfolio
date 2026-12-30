/**
 * Money helpers. All amounts are integer paise; no floating point.
 */

const AMOUNT_PATTERN = /^\d{1,7}(\.\d{1,2})?$/;

/** "250.5" → 25050. Returns null for anything that isn't a positive amount with ≤2 decimals. */
export function parsePaise(input: string): number | null {
  const value = input.trim();
  if (!AMOUNT_PATTERN.test(value)) return null;
  const [rupees, fraction = ""] = value.split(".");
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
  return paise > 0 ? paise : null;
}

/** 25050 → "250.50", grouped Indian style. Integer maths only. */
export function formatAmount(paise: number): string {
  const sign = paise < 0 ? "-" : "";
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100).toLocaleString("en-IN");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}${rupees}.${rest}`;
}

/** 25050 → "₹250.50". */
export function formatRupees(paise: number): string {
  return `₹${formatAmount(paise)}`;
}
