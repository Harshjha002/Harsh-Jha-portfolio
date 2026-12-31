"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import { providerName, providers, questions, type Message } from "@/lib/chatDemo";
import { ease, ms, s } from "@/lib/motion";
import type { Project } from "@/lib/projects";
import { tidy } from "@/lib/text";
import { control, Line, move, Stop, Token } from "./shapes";
import { Stage, type Details } from "./Stage";
import type { ChatDemo } from "./useChat";
import { useLeave } from "./useScene";

export const speaker = (from: Message["from"]) => (from === "you" ? "You" : `${providerName[from]} · Prepared reply`);

/** The newest reply, and one history that is wired to one model or the other. */
export default function ChatStage({ project, details, demo }: { project: Project; details: Details; demo: ChatDemo }) {
  const name = useId();
  const { provider, history, stage, asked } = demo;
  const scene = useLeave<HTMLDivElement>(demo.finish);
  const reply = history.at(-1);
  const question = asked ?? history.at(-2)?.text;
  const travelling = stage === "out" || stage === "back";

  return (
    <Stage
      project={project}
      details={details}
      caption={demo.status || project.caption}
      note="Simulation, no real AI call"
      scene={
        <div ref={scene} data-chat={stage} className="absolute inset-0 flex flex-col justify-between sm:flex-row sm:items-center sm:gap-10">
          <div role="log" aria-label="Newest reply" className="min-w-0 sm:mt-[calc((var(--scene)-11rem)/2)] sm:flex-1 sm:self-start">
            {question ? (
              <>
                {/* On phones the reply needs the room, and the question still shows in the list below. */}
                <p className={`font-sans text-base/5 font-normal text-muted lg:leading-6 ${asked ? "" : "max-sm:sr-only"}`}>
                  <span className="sr-only">You: </span>
                  {question}
                </p>
                {!asked && reply && (
                  <m.div
                    key={history.length}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: s(ms.flood), ease: ease.move }}
                  >
                    <p data-reply className="sm:mt-1 lg:mt-2">
                      {tidy(reply.text)}
                    </p>
                    <p className="mt-1 font-sans text-base/5 font-normal text-muted lg:mt-2 lg:leading-6">{speaker(reply.from)}</p>
                  </m.div>
                )}
              </>
            ) : (
              <p>{project.hint}</p>
            )}
          </div>

          {/* The wire swings from one model to the other. The history stays. */}
          <div data-fork className="fork relative shrink-0">
            <span
              aria-hidden="true"
              className="fork-wire absolute left-[calc(var(--dot)/2)] top-1/2 h-0"
              data-to={provider}
              style={move(ms.settle)}
            >
              <Line to="100%" />
              <Token at={stage === "out" || stage === "thinking" ? "100%" : "0%"} duration={travelling ? ms.travel : 0} hidden={!travelling} />
            </span>
            <p className="absolute left-0 top-1/2 -translate-y-1/2">
              <Stop tone="on">
                <span data-count>{history.length}</span>
              </Stop>
              <span className="absolute left-0 top-full sm:mt-2">History</span>
            </p>
            {providers.map((id) => (
              <p
                key={id}
                data-model={id}
                aria-hidden="true"
                className={`fork-end absolute flex items-center gap-3 ${provider === id ? "" : "text-muted"}`}
              >
                <Stop tone={provider !== id ? "idle" : stage === "thinking" ? "full" : stage === "failed" ? "blocked" : "on"} />
                {providerName[id]}
              </p>
            ))}
          </div>
        </div>
      }
      controls={
        <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-3 xl:grid-cols-[19rem_auto_auto_auto] xl:justify-start">
          <div className="relative max-sm:col-span-3">
            <label htmlFor={`${name}-question`} className="sr-only">
              Pick a question
            </label>
            <select
              id={`${name}-question`}
              value={demo.question}
              onChange={(e) => demo.setQuestion(Number(e.target.value))}
              className={`${control.field} w-full cursor-pointer appearance-none truncate pr-9`}
            >
              {questions.map(({ text }, i) => (
                <option key={text} value={i} className="bg-paper text-ink">
                  {text}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 12 8" className="pointer-events-none absolute right-3 top-1/2 w-3 -translate-y-1/2">
              <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
          <fieldset className="flex h-11 rounded-[4px] border border-ink sm:h-12">
            <legend className="sr-only">Model</legend>
            {providers.map((id) => (
              <label
                key={id}
                className={`relative flex cursor-pointer items-center px-2 font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink sm:px-4 ${provider === id ? "bg-ink text-paper" : ""}`}
              >
                <input
                  type="radio"
                  name={`${name}-model`}
                  checked={provider === id}
                  onChange={() => demo.choose(id)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {providerName[id]}
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => demo.send(false)} className={`${control.main} max-sm:px-2`}>
            Send
          </button>
          <button type="button" onClick={() => demo.send(true)} className={`${control.other} max-sm:px-2`}>
            Fail<span className="sr-only"> this call</span>
          </button>
        </div>
      }
    />
  );
}
