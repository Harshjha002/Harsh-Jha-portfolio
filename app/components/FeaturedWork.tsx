import { featuredProject } from "@/lib/projects";
import FlipLine from "./FlipLine";
import TransferDemo from "./TransferDemo";
import { Container, ExternalLink, LedgerRow, SectionHeading } from "./ui";

export default function FeaturedWork() {
  const project = featuredProject;
  const study = project.caseStudy!;

  return (
    <section id="work" aria-labelledby="work-heading" className="flip py-12 sm:py-16">
      <Container>
        <SectionHeading id="work-heading" number="01" label="Featured work" title={project.title} large />
        <p className="mt-4 max-w-[60ch] text-lg text-muted sm:text-xl">{project.summary}</p>
        <p className="mt-10">
          <FlipLine line="work" />
        </p>

        <div className="mt-10">
          <TransferDemo flow={study.flow} />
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
