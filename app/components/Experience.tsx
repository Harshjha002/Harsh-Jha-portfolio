import { experience } from "@/lib/experience";
import { Container, rowGrid, SectionHeading, sectionSpacing } from "./ui";

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="experience-heading" number="03" label="Experience" title="Where I've worked" />

        <ol className="mt-8 border-t border-line">
          {experience.map((job) => (
            <li key={`${job.company}-${job.dates}`} className={rowGrid}>
              <p className="font-mono text-sm text-muted">{job.dates}</p>
              <div className="max-w-[68ch]">
                <h3 className="font-heading text-xl font-semibold">{job.role}</h3>
                <p className="mt-0.5 text-muted">
                  {job.company} <span aria-hidden="true">·</span> {job.location}
                </p>
                <p className="mt-3 leading-relaxed">{job.summary}</p>
                <p className="mt-2 font-mono text-sm text-muted">
                  <span className="sr-only">Stack: </span>
                  {job.stack.join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
