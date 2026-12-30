import { education, skills } from "@/lib/profile";
import { Container, SectionHeading, sectionSpacing } from "./ui";

/** Skills and education in one compact section. */
export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="skills-heading" title="What I work with" />
        <div className="mt-8 grid gap-x-16 gap-y-12 lg:mt-10 lg:grid-cols-[2fr_1fr]">
          <dl>
            {skills.map((group) => (
              <div key={group.label} className="grid gap-1 border-b border-line py-4 first:pt-0 sm:grid-cols-[11rem_1fr] sm:gap-8">
                <dt className="font-mono text-muted sm:pt-1">{group.label}</dt>
                <dd className={group.label === "Main" ? "font-heading text-3xl font-semibold leading-tight tracking-[-0.03em] lg:text-4xl" : "text-lg"}>
                  {group.items.join(", ")}
                </dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="font-mono! font-normal text-muted">Education</h3>
            <ol className="mt-3 space-y-5">
              {education.map((entry) => (
                <li key={entry.degree}>
                  <p className="font-heading text-3xl font-semibold tracking-[-0.03em]">{entry.degree}</p>
                  <p className="mt-1 text-lg">{entry.institution}</p>
                  <p className="font-mono text-muted">{entry.dates}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
