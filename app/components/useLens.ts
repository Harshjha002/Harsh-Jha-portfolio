"use client";

import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useMemo } from "react";

const FOLLOW = { stiffness: 420, damping: 38, mass: 0.7 };
const OPEN = { stiffness: 170, damping: 24, mass: 0.8 };

/** A round window that follows a point on springs. Returns a clip-path and its controls. */
export function useLens() {
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const radius = useMotionValue(0);
  const smoothX = useSpring(x, FOLLOW);
  const smoothY = useSpring(y, FOLLOW);
  const smoothRadius = useSpring(radius, OPEN);
  const safeRadius = useTransform(smoothRadius, (r) => Math.max(0, r));
  const clipPath = useMotionTemplate`circle(${safeRadius}px at ${smoothX}px ${smoothY}px)`;

  const controls = useMemo(
    () => ({
      /** Move without a glide, for when the window is closed. */
      place(px: number, py: number) {
        x.jump(px);
        y.jump(py);
        smoothX.jump(px);
        smoothY.jump(py);
      },
      follow(px: number, py: number) {
        if (still) this.place(px, py);
        else {
          x.set(px);
          y.set(py);
        }
      },
      size(r: number) {
        radius.set(r);
        if (still) smoothRadius.jump(r);
      },
      isClosed: () => smoothRadius.get() < 1,
    }),
    [still, x, y, radius, smoothX, smoothY, smoothRadius],
  );

  return { clipPath, controls, still };
}
