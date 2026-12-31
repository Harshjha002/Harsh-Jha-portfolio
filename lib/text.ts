const NBSP = "\u00a0";

/** Ties the last word to the one before it, so it is never alone on a last line. */
export const tidy = (text: string) => text.replace(/ (\S+)$/, `${NBSP}$1`);

/** "A · B · C": a dot never starts a line, and the last two stay together. */
export const joined = (items: readonly string[]) =>
  items.map((item, i) => (i === 0 ? item : i === items.length - 1 ? `${NBSP}·${NBSP}${item}` : `${NBSP}· ${item}`)).join("");
