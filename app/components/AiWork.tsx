import { learning, profile } from "@/lib/profile";
import { aiProjects } from "@/lib/projects";
import { Container, ExternalLink, rowGrid, SectionHeading, sectionSpacing, StatusLabel } from "./ui";

export default function AiWork() {
  return (
    <section aria-labelledby="ai-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="ai-heading" number="02" label="AI work" title={profile.twoSides.ai.seen} hidden="ai" />

        <div className="mt-8 border-t border-line">
          {aiProjects.map((project) => (
            <article key={project.slug} className={rowGrid}>
              <p className="font-mono text-sm text-muted">{project.year}</p>
              <div className="max-w-[68ch]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="font-heading text-xl font-semibold">{project.title}</h3>
                  <StatusLabel status={project.status} />
                </div>
                <p className="mt-1 font-mono text-sm text-muted">{project.stack.join(" · ")}</p>
                <p className="mt-3 leading-relaxed">{project.summary}</p>
                {project.details && (
                  <ul className="mt-3 space-y-1">
                    {project.details.map((detail) => (
                      <li key={detail} className="flex gap-3">
                        <span aria-hidden="true" className="text-muted">
                          –
                        </span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-4">
                  <ExternalLink href={project.github}>Source on GitHub</ExternalLink>
                </p>
              </div>
            </article>
          ))}

          <div className={rowGrid}>
            <div>
              <StatusLabel status="Learning" />
            </div>
            <div className="max-w-[68ch]">
              <h3 className="font-heading text-xl font-semibold">{learning.topic}</h3>
              <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">Covered so far</dt>
                <dd>{learning.covered.join(", ")}</dd>
                <dt className="text-muted">Next</dt>
                <dd>{learning.next.join(", ")}</dd>
              </dl>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
