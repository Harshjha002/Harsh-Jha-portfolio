// Checks WCAG contrast for every text/background pair in the theme.
// Run: node scripts/check-contrast.mjs
const lum = (hex) => {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const themes = {
  light: { paper: "#F4F7F5", ink: "#14211B", muted: "#55645C", accent: "#0B6B4B", amber: "#8A5A00", onAccent: "#F4F7F5" },
  dark:  { paper: "#14211B", ink: "#F4F7F5", muted: "#9DB0A6", accent: "#5FC79B", amber: "#E0A84A", onAccent: "#14211B" },
};

let failed = false;
for (const [name, t] of Object.entries(themes)) {
  const pairs = [
    ["ink on paper", t.ink, t.paper],
    ["muted on paper", t.muted, t.paper],
    ["accent on paper", t.accent, t.paper],
    ["amber on paper", t.amber, t.paper],
    ["button text on accent", t.onAccent, t.accent],
  ];
  for (const [label, fg, bg] of pairs) {
    const r = ratio(fg, bg);
    const ok = r >= 4.5;
    if (!ok) failed = true;
    console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(5)}  ${label.padEnd(22)} ${fg} / ${bg}  ${r.toFixed(2)}:1`);
  }
}
process.exit(failed ? 1 : 0);
