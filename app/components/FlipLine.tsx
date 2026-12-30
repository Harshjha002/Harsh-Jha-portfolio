"use client";

import * as m from "motion/react-m";
import { useRef, useState, type PointerEvent } from "react";
import { profile } from "@/lib/profile";
import { useSide } from "./SideProvider";
import { useLens } from "./useLens";

export type HiddenLine = "work" | "ai" | "contact";

const text = "block px-4 py-7 [grid-area:1/1] sm:px-6 sm:py-9";

/** One large line with a second side. It opens from where the pointer enters. */
export default function FlipLine({ line }: { line: HiddenLine }) {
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
      className="group relative grid w-full cursor-pointer overflow-hidden border border-ink text-left font-heading text-[2rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-[4rem]"
    >
      <span className={text} aria-hidden={open}>
        {front}
      </span>
      <m.span aria-hidden={!open} style={{ clipPath }} className={`flip ${text}`}>
        {back}
      </m.span>
    </button>
  );
}
