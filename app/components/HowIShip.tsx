"use client";

import { useScroll, useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";
import { profile } from "@/lib/profile";
import { tidy } from "@/lib/text";
import { Container } from "./ui";
import { useStill } from "./useStill";

/** Three very large outlined lines that fill, one after the other, as you scroll. */
export default function HowIShip() {
  const { lines, proof } = profile.howIShip;
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.75", "end 0.6"] });

  return (
    <section aria-labelledby="ship-heading" className="border-y border-line bg-panel [--surface:var(--panel)] py-20 sm:py-28 lg:py-36">
      <Container>
        <h2 id="ship-heading" className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          How I ship
        </h2>
        <div ref={list} className="mt-8 space-y-6 lg:mt-10 lg:space-y-4">
          {lines.map((line, i) => (
            <Line key={line} text={tidy(line)} progress={scrollYProgress} from={i / lines.length} to={(i + 1) / lines.length} />
          ))}
        </div>
        <p className="mt-10 max-w-[68ch] text-lg leading-relaxed lg:mt-14">{tidy(proof)}</p>
      </Container>
    </section>
  );
}

type LineProps = { text: string; progress: MotionValue<number>; from: number; to: number };

function Line({ text, progress, from, to }: LineProps) {
  const still = useStill();
  const backgroundSize = useTransform(progress, [from, to], ["0% 100%", "100% 100%"]);
  return (
    <p className="ship-type relative font-heading font-semibold">
      <span className="outlined block">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        <m.span data-lit className="filling" style={{ backgroundSize: still ? "100% 100%" : backgroundSize }}>
          {text}
        </m.span>
      </span>
    </p>
  );
}
