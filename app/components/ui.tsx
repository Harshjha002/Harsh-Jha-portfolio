import type { ReactNode } from "react";
import type { Project } from "@/lib/projects";
import FlipLine, { type HiddenLine } from "./FlipLine";

/** Page column: ~1240px, left aligned. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** Numbered section heading, like a ledger folio. */
export function SectionHeading({
  id,
  number,
  label,
  title,
  hidden,
  aside,
}: {
  id: string;
  number: string;
  label: string;
  title: string;
  /** Set to give the heading a second side that shows on hover, tap or Enter. */
  hidden?: HiddenLine;
  aside?: ReactNode;
}) {
  return (
    <header className="border-t-2 border-ink pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted">
          <span className="text-ink">{number}</span>
          <span aria-hidden="true"> · </span>
          {label}
        </p>
        {aside}
      </div>
      {hidden ? (
        <h2 id={id} className="mt-5">
          <FlipLine line={hidden} />
        </h2>
      ) : (
        <h2 id={id} className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {title}
        </h2>
      )}
    </header>
  );
}

/**
 * A project panel's column: what it is, its name, one line with a second side,
 * and the scene. On short screens the line moves below the scene, so the name
 * and the scene fit together. Keyboard order follows where the browser allows.
 */
export function PanelBody({
  id,
  project,
  line,
  scene,
  children,
}: {
  id: string;
  project: Project;
  line: HiddenLine;
  scene: ReactNode;
  children: ReactNode;
}) {
  return (
    <Container className="flex flex-col [reading-flow:flex-visual]">
      <PanelHead id={id} project={project} />
      <p className="mb-8 mt-6 short:order-1 short:mb-0">
        <FlipLine line={line} size="panel" />
      </p>
      <div className="short:mt-4">{scene}</div>
      <div className="short:order-2">{children}</div>
    </Container>
  );
}

function PanelHead({ id, project }: { id: string; project: Project }) {
  return (
    <header>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-mono uppercase tracking-[0.08em] text-muted">{project.subtitle}</p>
        <StatusLabel status={project.status} />
      </div>
      <h2
        id={id}
        className="mt-3 text-[clamp(3rem,7.5vw,6rem)] short:mt-1 short:text-[3.25rem] font-semibold leading-[0.95] tracking-[-0.04em]"
      >
        {project.title}
      </h2>
    </header>
  );
}

/** Two-column ledger row: label on the left, detail on the right. Stacks on mobile. */
export function LedgerRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className={rowGrid}>
      <dt className="font-mono uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="max-w-[68ch] leading-relaxed">{children}</dd>
    </div>
  );
}

const buttonBase =
  "inline-flex min-h-11 items-center justify-center rounded-[4px] px-5 text-base font-medium transition-colors";

export const buttonStyles = {
  primary: `${buttonBase} bg-ink text-paper hover:opacity-90`,
  secondary: `${buttonBase} border border-ink text-ink hover:bg-ink hover:text-paper`,
};

/** Plain text link to an external page. */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-line decoration-1 underline-offset-4 hover:decoration-ink"
    >
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** "In progress" is brighter than "Learning". Neither competes with a title. */
export function StatusLabel({ status }: { status: "Done" | "In progress" | "Learning" }) {
  if (status === "Done") return null;
  const tone = status === "In progress" ? "border-ink text-ink" : "border-muted text-muted";
  return (
    <span
      className={`inline-block rounded-[4px] border px-2 py-0.5 font-mono uppercase tracking-[0.08em] ${tone}`}
    >
      {status}
    </span>
  );
}

/** Spacing shared by every section after the featured one. */
export const sectionSpacing = "py-9 sm:py-11";

/** Grid for a ledger row: left column for dates/labels, right for detail. */
export const rowGrid = "grid gap-1 border-b border-line py-5 sm:grid-cols-[11rem_1fr] sm:gap-8";
