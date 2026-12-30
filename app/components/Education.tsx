import { education } from "@/lib/profile";
import { Container, rowGrid, SectionHeading, sectionSpacing } from "./ui";

export default function Education() {
  return (
    <section aria-labelledby="education-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="education-heading" number="06" label="Education" title="Education" />

        <ol className="mt-8 border-t border-line">
          {education.map((entry) => (
            <li key={entry.degree} className={rowGrid}>
              <p className="font-mono text-sm text-muted">{entry.dates}</p>
              <p>
                <span className="font-medium">{entry.degree}</span>
                <span aria-hidden="true" className="text-muted">
                  {" · "}
                </span>
                <span className="sr-only">, </span>
                {entry.institution}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
