"use client";

import type { ReactNode } from "react";
import type { Project } from "@/lib/projects";
import { joined, tidy } from "@/lib/text";
import { ExternalLink } from "../ui";
import TurnLine from "./TurnLine";

/*
 * The one stage every project is shown on: a large line, a scene, a caption,
 * a row of controls and a footer. Each part has a fixed height (see .stage in
 * globals.css), so changing the project never moves the page.
 */

export type Details = { id: string; open: boolean; toggle: () => void };

export function Stage({
  project,
  details,
  scene,
  caption,
  note,
  controls,
  cover,
}: {
  project: Project;
  details: Details;
  scene: ReactNode;
  /** The project's own line, or what just happened. */
  caption: string;
  /** Says that a scene is a simulation. */
  note?: string;
  controls: ReactNode;
  cover?: ReactNode;
}) {
  return (
    <div className="stage relative isolate">
      {project.hidden ? (
        <TurnLine line={project.hidden} />
      ) : (
        <p className="stage-line font-heading font-semibold">{project.line}</p>
      )}
      <div data-stage-scene className="stage-scene relative mt-(--gap) font-heading font-semibold">
        {scene}
      </div>
      <div className="mt-(--gap) flex h-20 flex-col-reverse justify-end text-base/5 sm:h-10 lg:leading-6 sm:flex-row sm:justify-between sm:gap-8 lg:h-12">
        <p role="status" className="max-sm:h-15">
          {tidy(caption)}
        </p>
        {note && <p className="shrink-0 text-muted">{note}</p>}
      </div>
      <div data-stage-controls className="mt-2 h-24 sm:mt-4 sm:h-12">
        {controls}
      </div>
      <div className="mt-(--gap) flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line pt-3">
        <p className="min-h-12 text-muted max-xl:w-full sm:min-h-0 xl:mr-auto">
          <span className="sr-only">Stack: </span>
          {joined(project.stack)}
        </p>
        <ExternalLink href={project.github}>
          Source<span className="sr-only"> of {project.title} on GitHub</span>
        </ExternalLink>
        {project.live && (
          <ExternalLink href={project.live}>
            Live<span className="sr-only"> API docs of {project.title}</span>
          </ExternalLink>
        )}
        <button
          type="button"
          aria-expanded={details.open}
          aria-controls={details.id}
          onClick={details.toggle}
          className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium underline decoration-line underline-offset-4 hover:decoration-ink xl:ml-0"
        >
          How it works
          <span aria-hidden="true" className={`inline-block transition-transform ${details.open ? "rotate-45" : ""}`}>
            +
          </span>
        </button>
      </div>
      {cover}
    </div>
  );
}
