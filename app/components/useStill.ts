"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const watch = (update: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
};

/**
 * True when the visitor asked for less motion. The server can't know, so this
 * starts as false and corrects itself right after the page loads. Anything drawn
 * from it is then really updated, which a plain client-only value would skip.
 */
export const useStill = () => useSyncExternalStore(watch, prefersReducedMotion, () => false);
