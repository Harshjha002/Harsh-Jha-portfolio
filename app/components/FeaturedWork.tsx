import { featuredProject } from "@/lib/projects";
import { Panel, PanelFoot } from "./Panels";
import TransferDemo from "./TransferDemo";
import { ExternalLink, LedgerRow, PanelBody } from "./ui";

export default function FeaturedWork() {
  const project = featuredProject;
  const study = project.caseStudy!;

  return (
    <Panel id={project.slug} label="work-heading">
      <PanelBody id="work-heading" project={project} line="work" scene={<TransferDemo flow={study.flow} />}>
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
          <figure className="mt-6 max-w-[68ch]">
            <pre
              tabIndex={0}
              aria-label="Code that locks the sender"
              className="overflow-x-auto rounded-[4px] border border-line bg-paper p-4 font-mono text-sm leading-6 sm:p-5"
            >
              <code>{study.code.text}</code>
            </pre>
            <figcaption className="mt-4 leading-relaxed">
              {study.code.note} <ExternalLink href={study.code.href}>See the file on GitHub</ExternalLink>
            </figcaption>
          </figure>
        </PanelFoot>
      </PanelBody>
    </Panel>
  );
}
