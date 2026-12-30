"use client";

import { HIDDEN_TOTAL, useSide } from "./SideProvider";

/** Turns the page over, and counts the hidden lines found so far. */
export default function SideSwitch() {
  const { side, found, switchSide } = useSide();

  return (
    <button
      type="button"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        switchSide(box.left + box.height / 2, box.top + box.height / 2);
      }}
      className="group inline-flex min-h-9 cursor-pointer items-center gap-2 text-[0.95rem]"
    >
      <span
        aria-hidden="true"
        className={`block h-5 w-5 overflow-hidden rounded-full border-2 border-ink transition-transform duration-500 group-hover:rotate-180 ${side === "other" ? "rotate-180" : ""}`}
      >
        <span className="block h-full w-1/2 bg-ink" />
      </span>
      <span className="sr-only">{side === "seen" ? "Show the other side of this site" : "Show the first side of this site"}.</span>
      <span className="font-mono text-sm">
        {found.size}/{HIDDEN_TOTAL}
        <span className="sr-only"> hidden lines found</span>
      </span>
    </button>
  );
}
