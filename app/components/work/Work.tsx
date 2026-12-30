"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { projects } from "@/lib/projects";
import { Container } from "../ui";
import { AskStage, FinanceStage, WalletStage } from "./BackendStages";
import ChatStage from "./ChatStage";
import LedgerStage from "./LedgerStage";
import type { Details } from "./Stage";
import { useChat } from "./useChat";
import { useLedger } from "./useLedger";
import WorkDetails from "./WorkDetails";

const steps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** All five projects as tabs, on one stage. Only the chosen one is on the page. */
export default function Work() {
  const id = useId();
  const [chosen, setChosen] = useState(0);
  const [open, setOpen] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const opened = useRef<HTMLDivElement>(null);
  // Kept here, so the money and the chat are still there when you come back.
  const ledger = useLedger();
  const chat = useChat();
  const project = projects[chosen];

  const details: Details = {
    id: `${id}-details`,
    open,
    toggle() {
      flushSync(() => setOpen(!open));
      // It opens below the screen, so bring its start into view.
      if (!open) opened.current!.scrollIntoView();
    },
  };

  function onKeyDown(e: KeyboardEvent) {
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? projects.length - 1 : e.key in steps ? (chosen + steps[e.key] + projects.length) % projects.length : null;
    if (next === null) return;
    e.preventDefault();
    setChosen(next);
    tabs.current[next]!.focus();
  }

  const stage = { project, details };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      // The buttons and links answer at once here: only transform and opacity move.
      className="overflow-x-clip border-y border-line bg-panel [&_:is(a,button)]:transition-none"
    >
      <Container className="grid content-center gap-x-16 pb-3 pt-1 sm:py-10 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-5">
        <div>
          <h2 id="work-heading" className="text-base/6 font-normal text-muted">
            <span className="font-mono">Work</span>
          </h2>
          <div
            role="tablist"
            aria-label="Projects"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="mt-1 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:mt-5 lg:grid-cols-1 lg:gap-y-2"
          >
            {projects.map(({ slug, title, status }, i) => (
              <button
                key={slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-${slug}`}
                aria-selected={chosen === i}
                aria-controls={`${id}-stage`}
                tabIndex={chosen === i ? 0 : -1}
                onClick={() => setChosen(i)}
                className={`relative flex min-h-11 cursor-pointer flex-col justify-center text-left font-heading text-lg/5 font-semibold tracking-[-0.02em] sm:min-h-12 lg:min-h-14 lg:text-[1.75rem]/8 ${chosen === i ? "" : "text-muted hover:text-ink"}`}
              >
                {chosen === i && (
                  <span aria-hidden="true" className="absolute inset-y-1.5 -left-3 w-1.5 bg-stop lg:-left-5 lg:w-2" />
                )}
                {title}
                {status !== "Done" && (
                  <span className="font-mono text-sm/4 font-normal tracking-normal lg:text-base/5">{status}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" id={`${id}-stage`} aria-labelledby={`${id}-${project.slug}`} className="mt-4 min-w-0 sm:mt-8 lg:mt-0">
          {project.slug === "nivora-ledger" && <LedgerStage {...stage} demo={ledger} />}
          {project.slug === "genai-chatbot" && <ChatStage {...stage} demo={chat} />}
          {project.slug === "nivora-finance" && <FinanceStage {...stage} />}
          {project.slug === "nivora-ask" && <AskStage {...stage} />}
          {project.slug === "nivora-wallet" && <WalletStage {...stage} />}
        </div>
      </Container>

      <div ref={opened} id={details.id} hidden={!open} className="scroll-mt-[45svh]">
        <Container className="pb-16 pt-8 lg:pb-24">
          <WorkDetails project={project} ledger={ledger} chat={chat} />
        </Container>
      </div>
    </section>
  );
}
