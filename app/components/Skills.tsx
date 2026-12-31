import { education, skills } from "@/lib/profile";
import { Container, SectionHeading, sectionSpacing } from "./ui";

/** Set by weight: the main tools very large, the rest medium, what comes next outlined. */
const looks: Record<string, string> = {
  Main: "skill-type gap-x-[0.3em]",
  Learning: "outlined gap-x-4 text-2xl leading-snug tracking-[-0.02em] sm:gap-x-8 sm:text-5xl",
};
const medium = "gap-x-6 text-[1.375rem] leading-snug tracking-[-0.02em] sm:gap-x-8 sm:text-4xl";

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="skills-heading" title="What I work with" />
        <div className="mt-8 space-y-10 lg:mt-12 lg:space-y-14">
          {skills.map(({ label, items }) => (
            <div key={label}>
              <h3 className={label === "Main" ? "sr-only" : "text-base font-normal text-muted"}>
                <span className="font-mono">{label}</span>
              </h3>
              <ul className={`flex flex-wrap font-heading font-semibold ${label === "Main" ? "" : "mt-2"} ${looks[label] ?? medium}`}>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-line pt-5 lg:mt-16">
          <h3 className="sr-only">Education</h3>
          <ul className="flex flex-wrap gap-x-8 gap-y-1 text-muted">
            {education.map(({ degree, institution, dates }) => (
              <li key={degree}>
                {degree}, {institution}, {dates}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
