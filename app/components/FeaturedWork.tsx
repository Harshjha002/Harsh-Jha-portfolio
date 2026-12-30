import { featuredProject } from "@/lib/projects";
import FlipLine from "./FlipLine";
import TransferDemo from "./TransferDemo";
import { Container, ExternalLink, LedgerRow, SectionHeading } from "./ui";

export default function FeaturedWork() {
  const project = featuredProject;
  const study = project.caseStudy!;

  return (
    <section id="work" aria-labelledby="work-heading" className="pb-11 pt-6 sm:pb-14 sm:pt-8">
      <Container>
        <SectionHeading id="work-heading" number="01" label="Featured work" title={project.title} />
        <p className="mt-3 max-w-[60ch] text-lg text-muted">{project.summary}</p>
        <p className="mt-10">
          <FlipLine line="work" />
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <TransferDemo />

          <div>
            <h3 className="font-heading text-lg font-semibold">Request flow for a transfer</h3>
            <p className="mt-1 text-sm text-muted">POST /v1/api/transaction, in order.</p>
            <ol className="mt-5 border-l-2 border-ink">
              {study.flow.map((step, i) => (
                <li key={step} className="relative flex gap-4 py-2.5 pl-5">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-[1.1rem] h-2 w-2 bg-ink"
                  />
                  <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              If any step inside the transaction fails, nothing is written.
            </p>
          </div>
        </div>

        <dl className="mt-12 border-t border-line">
          <LedgerRow label="Problem">{study.problem}</LedgerRow>
          <LedgerRow label="Approach">{study.approach}</LedgerRow>
          <LedgerRow label="Hardest part">{study.hardest}</LedgerRow>
          <LedgerRow label="Result">
            <ul className="space-y-2">
              {study.result.map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden="true" className="font-mono text-accent">
                    ✓
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </LedgerRow>
          <LedgerRow label="Stack">
            <span className="font-mono text-[0.95rem]">{project.stack.join(", ")}</span>
          </LedgerRow>
        </dl>

        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2" aria-label="Nivora Ledger links">
          <li>
            <ExternalLink href={project.github}>Source on GitHub</ExternalLink>
          </li>
          {project.live && (
            <li>
              <ExternalLink href={project.live}>Live API docs</ExternalLink>
            </li>
          )}
        </ul>
      </Container>
    </section>
  );
}
