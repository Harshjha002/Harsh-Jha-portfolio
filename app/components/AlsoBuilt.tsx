import { alsoBuiltProjects } from "@/lib/projects";
import { Container, ExternalLink, rowGrid, SectionHeading, sectionSpacing } from "./ui";

export default function AlsoBuilt() {
  return (
    <section aria-labelledby="also-built-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="also-built-heading" number="04" label="Also built" title="Other backend projects" />

        <ul className="mt-8 border-t border-line">
          {alsoBuiltProjects.map((project) => (
            <li key={project.slug} className={rowGrid}>
              <h3 className="font-heading text-lg font-semibold">{project.title}</h3>
              <div className="max-w-[68ch]">
                <p className="leading-relaxed">{project.summary}</p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                  <p className="font-mono text-sm text-muted">
                    <span className="sr-only">Stack: </span>
                    {project.stack.join(" · ")}
                  </p>
                  <ExternalLink href={project.github}>
                    GitHub<span className="sr-only">: {project.title}</span>
                  </ExternalLink>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
