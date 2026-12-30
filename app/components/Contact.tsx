"use client";

import { useMotionTemplate, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";
import { profile } from "@/lib/profile";
import AllFound from "./AllFound";
import FlipLine from "./FlipLine";
import { Container, ExternalLink } from "./ui";
import { useStill } from "./useStill";

/** The ending: the hidden side opens to the whole screen as it scrolls in. */
export default function Contact() {
  const { contact, links, resume } = profile;
  const section = useRef<HTMLElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start 0.25"] });
  // Never narrower than the text column, so it cuts through nothing.
  const closed = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const clipPath = useMotionTemplate`inset(0px calc(${closed} * max(1rem, (100vw - 73.5rem) / 2 - 1.5rem)))`;
  const large =
    "font-heading text-2xl font-semibold tracking-[-0.03em] underline decoration-[0.06em] underline-offset-[0.18em] hover:decoration-[0.12em] sm:text-4xl lg:text-5xl";
  const small = "underline decoration-line decoration-1 underline-offset-4 hover:decoration-ink";

  return (
    <section ref={section} id="contact" aria-labelledby="contact-heading" className="mt-12 overflow-x-clip lg:mt-20">
      <m.div data-ending className="flip flex min-h-svh flex-col" style={{ clipPath: still ? "none" : clipPath }}>
        <Container className="flex flex-1 flex-col justify-between gap-10 pb-8 pt-10 sm:pt-24">
          <h2 id="contact-heading">
            <FlipLine line="contact" size="ending" />
          </h2>
          <div>
            <ul className="flex flex-wrap items-baseline gap-x-12 gap-y-4">
              <li>
                <a href={`mailto:${contact.email}`} className={large}>
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={resume} className={large}>
                  Resume<span className="sr-only"> (PDF)</span>
                </a>
              </li>
            </ul>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <li>
                <a href={contact.phoneHref} className={small}>
                  {contact.phone}
                </a>
              </li>
              <li>
                <ExternalLink href={links.linkedin.href}>{links.linkedin.label}</ExternalLink>
              </li>
            </ul>
            <AllFound />
            <footer className="mt-4 text-muted">
              <span className="font-mono">© {profile.footerYear}</span> {profile.name}
            </footer>
          </div>
        </Container>
      </m.div>
    </section>
  );
}
