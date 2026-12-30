"use client";

import * as m from "motion/react-m";
import { useRef, useState, type PointerEvent } from "react";
import { profile } from "@/lib/profile";
import { useSide } from "./SideProvider";
import { useLens } from "./useLens";

export type HiddenLine = "work" | "ai" | "contact";

const sizes = {
  large: {
    button: "text-[2rem] leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-[4rem]",
    text: "px-4 py-7 sm:px-6 sm:py-9",
    mark: "h-8 w-8 lg:h-11 lg:w-11",
  },
  /** Hero size, for the end of the page. */
  ending: {
    button: "hero-type border-0! -mx-5 w-[calc(100%+2.5rem)]! sm:-mx-8 sm:w-[calc(100%+4rem)]!",
    // The first line is short, so the mark sits beside it and takes no width.
    text: "relative px-5 py-3 sm:px-8 sm:py-5",
    mark: "absolute right-5 top-4 sm:right-8 h-9 w-9 sm:h-14 sm:w-14 lg:top-6 lg:h-20 lg:w-20",
  },
  panel: {
    button: "text-[1.625rem] leading-[1.1] tracking-[-0.025em] sm:text-[2rem] lg:text-4xl lg:leading-[1.1]",
    text: "px-4 py-4 sm:px-5",
    mark: "h-6 w-6",
  },
};

/** The same half-turned circle as the switch in the header: there is another side. */
function Mark({ size, turned }: { size: string; turned: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 overflow-hidden rounded-full border-2 border-ink transition-transform ${size} ${turned ? "rotate-180" : ""}`}
    >
      <span className="block h-full w-1/2 bg-ink" />
    </span>
  );
}

/** One large line with a second side. It opens from where the pointer enters. */
export default function FlipLine({ line, size = "large" }: { line: HiddenLine; size?: keyof typeof sizes }) {
  const { button, mark } = sizes[size];
  const text = `flex items-center justify-between gap-6 [grid-area:1/1] ${sizes[size].text}`;
  const { side, markFound } = useSide();
  const { clipPath, controls } = useLens();
  const [open, setOpen] = useState(false);
  const pointer = useRef("");
  const copy = profile.twoSides[line];
  const [front, back] = side === "seen" ? [copy.seen, copy.other] : [copy.other, copy.seen];

  function show(el: HTMLElement, clientX?: number, clientY?: number) {
    const box = el.getBoundingClientRect();
    const px = clientX === undefined ? 0 : clientX - box.left;
    const py = clientY === undefined ? box.height / 2 : clientY - box.top;
    if (controls.isClosed()) controls.place(px, py);
    controls.size(Math.hypot(box.width, box.height) + 20);
    setOpen(true);
    markFound(line);
  }

  function hide() {
    controls.size(0);
    setOpen(false);
  }

  return (
    <button
      type="button"
      aria-pressed={open}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onPointerEnter={(e: PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType === "mouse") show(e.currentTarget, e.clientX, e.clientY);
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onClick={(e) => {
        const byMouse = e.detail > 0 && pointer.current === "mouse";
        if (byMouse) return; // Hover already shows it.
        if (open) hide();
        else if (e.detail > 0) show(e.currentTarget, e.clientX, e.clientY);
        else show(e.currentTarget);
      }}
      className={`relative grid w-full cursor-pointer overflow-hidden border border-ink text-left font-heading font-semibold ${button}`}
    >
      <span className={text} aria-hidden={open}>
        {front}
        <Mark size={mark} turned={false} />
      </span>
      <m.span aria-hidden={!open} style={{ clipPath }} className={`flip ${text}`}>
        {back}
        <Mark size={mark} turned />
      </m.span>
    </button>
  );
}
