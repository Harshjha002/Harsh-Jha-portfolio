"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Plays a short scene once each time it comes on screen. `times` holds the
 * moment, in ms, each step starts. Returns the current step, from 0.
 * With reduced motion it shows the last step.
 */
export function useScene<T extends HTMLElement>(times: readonly number[]) {
  const ref = useRef<T>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let timers: number[] = [];
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          stop();
          setStep(0);
        } else if (entry.intersectionRatio >= 0.7 && timers.length === 0) {
          if (prefersReducedMotion()) setStep(times.length);
          else timers = times.map((time, i) => window.setTimeout(() => setStep(i + 1), time));
        }
      },
      { threshold: [0, 0.7] },
    );
    observer.observe(ref.current!);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [times]);

  return { ref, step };
}
