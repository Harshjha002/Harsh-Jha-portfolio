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
  seen:  { paper: "#0C0B0B", panel: "#141211", next: "#1F1C1A", ink: "#F2EDE6", muted: "#A39C93", stop: "#8E1320", onStop: "#FFFFFF" },
  other: { paper: "#8E1320", panel: "#8E1320", next: "#8E1320", ink: "#FFFFFF", muted: "#F0C9CD", stop: "#FFFFFF", onStop: "#8E1320" },
};

let failed = false;
for (const [name, t] of Object.entries(themes)) {
  const pairs = [
    ["ink on paper", t.ink, t.paper],
    ["muted on paper", t.muted, t.paper],
    ["ink on panel", t.ink, t.panel],
    ["muted on panel", t.muted, t.panel],
    ["ink on arriving panel", t.ink, t.next],
    ["muted on arriving panel", t.muted, t.next],
    ["blocked step", t.onStop, t.stop],
    ["paper on ink (buttons)", t.paper, t.ink],
  ];
  for (const [label, fg, bg] of pairs) {
    const r = ratio(fg, bg);
    const ok = r >= 4.5;
    if (!ok) failed = true;
    console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(5)}  ${label.padEnd(24)} ${fg} / ${bg}  ${r.toFixed(2)}:1`);
  }
}
process.exit(failed ? 1 : 0);
