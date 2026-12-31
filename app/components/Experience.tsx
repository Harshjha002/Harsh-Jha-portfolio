"use client";

import { useInView, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";
import { experience, type ExperienceEntry } from "@/lib/experience";
import { joined, tidy } from "@/lib/text";
import { Container, SectionHeading, sectionSpacing } from "./ui";
import { useStill } from "./useStill";

/** A line fills as you scroll, and each job comes into focus as it passes the middle. */
export default function Experience() {
  const list = useRef<HTMLDivElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.6", "end 0.6"] });

  return (
    <section id="experience" aria-labelledby="experience-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="experience-heading" title="Where I've worked" />
        <div ref={list} className="relative mt-10 lg:mt-14">
          <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-1 bg-line lg:w-1.5" />
          <m.span
            aria-hidden="true"
            data-line-fill
            className="absolute bottom-0 left-0 top-0 w-1 origin-top bg-ink lg:w-1.5"
            style={{ scaleY: still ? 1 : scrollYProgress }}
          />
          <ol className="space-y-14 pl-6 sm:pl-10 lg:space-y-24 lg:pl-16">
            {experience.map((job) => (
              <Job key={`${job.company}-${job.dates}`} job={job} still={still} />
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

function Job({ job, still }: { job: ExperienceEntry; still: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const near = useInView(ref, { margin: "-35% 0px -40% 0px" });
  const focused = near || still;

  return (
    // Out of focus is a quieter colour that still reads well, never a blur.
    <li
      ref={ref}
      data-focused={focused}
      className={`origin-left transition-[color,transform] duration-300 ${focused ? "text-ink" : "scale-[0.97] text-muted"}`}
    >
      <p className="font-mono">{job.dates}</p>
      <h3 className="mt-2 text-[2rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl">{job.role}</h3>
      <p className="mt-3 text-lg">
        {job.company} <span aria-hidden="true">·</span> {job.location}
      </p>
      <p className="mt-3 max-w-[60ch] text-lg leading-relaxed">{tidy(job.summary)}</p>
      <p className="mt-3 font-mono">
        <span className="sr-only">Stack: </span>
        {joined(job.stack)}
      </p>
    </li>
  );
}
