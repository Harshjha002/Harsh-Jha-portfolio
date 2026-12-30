import { featuredProject } from "@/lib/projects";
import { Panel, PanelFoot } from "./Panels";
import TransferDemo from "./TransferDemo";
import { Container, ExternalLink, LedgerRow, PanelHead } from "./ui";

export default function FeaturedWork() {
  const project = featuredProject;
  const study = project.caseStudy!;

  return (
    <Panel id={project.slug} label="work-heading">
      <Container>
        <PanelHead id="work-heading" project={project} line="work" />
        <TransferDemo flow={study.flow} />
        <PanelFoot
          stack={project.stack}
          links={
            <>
              <ExternalLink href={project.github}>Source on GitHub</ExternalLink>
              {project.live && <ExternalLink href={project.live}>Live API docs</ExternalLink>}
            </>
          }
        >
          <p className="mt-6 max-w-[68ch] leading-relaxed">{project.summary}</p>
          <dl className="mt-6 border-t border-line">
            <LedgerRow label="Problem">{study.problem}</LedgerRow>
            <LedgerRow label="Approach">{study.approach}</LedgerRow>
            <LedgerRow label="Hardest part">{study.hardest}</LedgerRow>
            <LedgerRow label="Result">
              <ul className="space-y-2">
                {study.result.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden="true" className="font-mono">
                      ✓
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </LedgerRow>
          </dl>
        </PanelFoot>
      </Container>
    </Panel>
  );
}
