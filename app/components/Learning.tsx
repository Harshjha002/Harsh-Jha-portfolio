"use client";

import * as m from "motion/react-m";
import { ease, ms, s } from "@/lib/motion";
import { learningPath } from "@/lib/profile";
import { Container, SectionHeading, sectionSpacing } from "./ui";

/** Solid words are covered. Outlined words come next. The state is also written out. */
export default function Learning() {
  return (
    <section aria-labelledby="learning-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="learning-heading" title="Learning path" />
        <ol className="mt-8">
          {learningPath.map(({ name, state }) => (
            <m.li
              key={name}
              className="flex items-center justify-between gap-4 border-b border-line py-2 lg:py-3"
              initial={{ x: -24 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: s(ms.settle), ease: ease.move }}
            >
              <span className={`step-type font-heading font-semibold ${state === "Covered" ? "" : "outlined"}`}>{name}</span>
              <span className={`shrink-0 font-mono max-sm:text-sm ${state === "Next" ? "text-muted" : "text-ink"}`}>
                {state === "Learning now" ? <span className="rounded-[4px] border border-ink px-2 py-1">{state}</span> : state}
              </span>
            </m.li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
