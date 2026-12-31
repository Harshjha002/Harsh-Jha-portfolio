"use client";

import * as m from "motion/react-m";
import { profile } from "@/lib/profile";
import { tidy } from "@/lib/text";
import { HIDDEN_TOTAL, useSide } from "./SideProvider";

export default function AllFound() {
  const { found } = useSide();
  const done = found.size === HIDDEN_TOTAL;

  return (
    <p aria-live="polite" className="mt-8 min-h-8 text-lg">
      {done && (
        <m.span className="inline-block" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          {tidy(profile.twoSides.allFound)}
        </m.span>
      )}
    </p>
  );
}
