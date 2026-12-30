"use client";

import { useRef, useState } from "react";
import { ms } from "@/lib/motion";
import { profile } from "@/lib/profile";
import { useSide } from "../SideProvider";
import { fade, move } from "./shapes";

/**
 * A project's large line with a second side. The other colour grows from the
 * half-turned circle, the same sign as the switch in the header.
 */
export default function TurnLine({ line }: { line: "work" | "ai" }) {
  const { side, markFound } = useSide();
  const [open, setOpen] = useState(false);
  const pointer = useRef("");
  const copy = profile.twoSides[line];
  const [front, back] = side === "seen" ? [copy.seen, copy.other] : [copy.other, copy.seen];

  const show = (next: boolean) => {
    setOpen(next);
    if (next) markFound(line);
  };

  return (
    <button
      type="button"
      data-turn-line
      aria-pressed={open}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onPointerEnter={(e) => e.pointerType === "mouse" && show(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && show(false)}
      // Hover already shows it for a mouse.
      onClick={(e) => !(e.detail > 0 && pointer.current === "mouse") && show(!open)}
      className="stage-line relative block w-full cursor-pointer text-left font-heading font-semibold"
    >
      <span aria-hidden="true" className="flip absolute -inset-x-(--bleed) -inset-y-2 overflow-hidden bg-transparent!">
        <span
          data-turn
          className="absolute right-(--bleed) top-[0.5em] aspect-square w-[220%] rounded-full bg-paper"
          style={{ ...move(ms.settle), transform: `translate(50%, -50%) scale(${open ? 1 : 0})` }}
        />
      </span>
      <span aria-hidden={open} className={`relative block ${fade(!open)}`}>
        {front}
        <span
          aria-hidden="true"
          className="absolute right-0 top-[0.2em] block size-[0.62em] overflow-hidden rounded-full border-4 border-ink"
        >
          <span className="block h-full w-1/2 bg-ink" />
        </span>
      </span>
      <span aria-hidden={!open} className={`flip absolute inset-0 bg-transparent! ${fade(open)}`}>
        {back}
      </span>
    </button>
  );
}
