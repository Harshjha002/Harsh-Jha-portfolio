"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Plays a short scene each time it comes on screen, and on request. `times`
 * holds the moment, in ms, each step starts. Off screen nothing runs. With
 * reduced motion it shows the last step.
 */
export function useScene(times: readonly number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState(0);

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    stop();
    if (prefersReducedMotion()) return setStep(times.length);
    setStep(0);
    timers.current = times.map((time, i) => window.setTimeout(() => setStep(i + 1), time));
  }, [stop, times]);

  useEffect(() => {
    let playing = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          stop();
          setStep(0);
          playing = false;
        } else if (entry.intersectionRatio >= 0.5 && !playing) {
          playing = true;
          play();
        }
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(ref.current!);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [play, stop]);

  return { ref, step, play };
}

/** Ends a run when its scene leaves the screen, or makes way for another project. */
export function useLeave<T extends HTMLElement>(finish: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => !entry.isIntersecting && finish());
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      finish();
    };
  }, [finish]);
  return ref;
}
