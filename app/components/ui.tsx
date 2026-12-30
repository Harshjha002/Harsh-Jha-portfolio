import type { ReactNode } from "react";

/** Page column: ~1240px, left aligned. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** The heading of a plain section. */
export function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2 id={id} className="border-t-2 border-ink pt-5 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
      {title}
    </h2>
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

/** Spacing shared by every plain section. */
export const sectionSpacing = "py-16 sm:py-20 lg:py-28";

/** Grid for a ledger row: left column for dates/labels, right for detail. */
const rowGrid = "grid gap-1 border-b border-line py-5 sm:grid-cols-[11rem_1fr] sm:gap-8";
