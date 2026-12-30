/**
 * The site's one motion style. Every duration and curve lives here.
 * Small reactions: 150-250ms. Big moments: 600-900ms.
 * globals.css reads the CSS values through variables set in the layout.
 */

type Curve = [number, number, number, number];
const css = (curve: Curve) => `cubic-bezier(${curve.join(",")})`;

/** Milliseconds. */
export const ms = {
  /** Hover, press, a row lighting up. */
  quick: 200,
  /** The token moving to the next stop of the transfer. */
  hop: 420,
  /** Crossing a whole scene. */
  travel: 700,
  /** Crimson filling a stop or the whole stage. */
  flood: 400,
  /** The two words of a blocked retry, held long enough to read. */
  read: 1200,
  /** Coming to rest: the wire swinging over, crimson closing. */
  settle: 600,
  /** The whole page turning over. */
  page: 850,
} as const;

/** Seconds, for Motion. */
export const s = (duration: number) => duration / 1000;

const moveCurve: Curve = [0.4, 0, 0.2, 1];
const turnCurve: Curve = [0.7, 0, 0.15, 1];

export const ease = { move: moveCurve, turn: turnCurve };
export const cssEase = { move: css(moveCurve), turn: css(turnCurve) };

export const spring = {
  /** The hero circle following the pointer. */
  follow: { stiffness: 420, damping: 38, mass: 0.7 },
  /** A circle opening or closing. */
  open: { stiffness: 170, damping: 24, mass: 0.8 },
  /** The hero circle being drawn towards the hidden words. */
  pull: { stiffness: 90, damping: 19 },
};

export const wait = (duration: number) => new Promise<void>((resolve) => setTimeout(resolve, duration));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
