"use client";

import * as m from "motion/react-m";
import { useRef, useState, type PointerEvent } from "react";
import { profile } from "@/lib/profile";
import { useSide } from "./SideProvider";
import { useLens } from "./useLens";

/** The same half-turned circle as the switch in the header: there is another side. */
function Mark({ turned }: { turned: boolean }) {
  return (
    <span
      aria-hidden="true"
      // The first line is short, so the mark sits beside it and takes no width.
      className={`absolute right-5 top-3.5 block h-6 w-6 overflow-hidden rounded-full border-2 border-ink sm:right-8 sm:top-4 sm:h-14 sm:w-14 lg:top-6 lg:h-20 lg:w-20 ${turned ? "rotate-180" : ""}`}
    >
      <span className="block h-full w-1/2 bg-ink" />
    </span>
  );
}

const text = "relative px-5 py-3 [grid-area:1/1] sm:px-8 sm:py-5";

/** The last line of the page, with a second side. It opens from where the pointer enters. */
export default function FlipLine() {
  const { side, markFound } = useSide();
  const { clipPath, controls } = useLens();
  const [open, setOpen] = useState(false);
  const pointer = useRef("");
  const copy = profile.twoSides.contact;
  const [front, back] = side === "seen" ? [copy.seen, copy.other] : [copy.other, copy.seen];

  function show(el: HTMLElement, clientX?: number, clientY?: number) {
    const box = el.getBoundingClientRect();
    const px = clientX === undefined ? 0 : clientX - box.left;
    const py = clientY === undefined ? box.height / 2 : clientY - box.top;
    if (controls.isClosed()) controls.place(px, py);
    controls.size(Math.hypot(box.width, box.height) + 20);
    setOpen(true);
    markFound("contact");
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
      className="hero-type relative [--fit:11.6] [--most:6.3rem] -mx-5 grid w-[calc(100%+2.5rem)] cursor-pointer overflow-hidden text-left font-heading font-semibold sm:-mx-8 sm:w-[calc(100%+4rem)]"
    >
      <span className={text} aria-hidden={open}>
        {front}
        <Mark turned={false} />
      </span>
      <m.span aria-hidden={!open} style={{ clipPath }} className={`flip ${text}`}>
        {back}
        <Mark turned />
      </m.span>
    </button>
  );
}
