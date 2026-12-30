import { skills } from "@/lib/profile";
import { Container, LedgerRow, SectionHeading, sectionSpacing } from "./ui";

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="skills-heading" number="05" label="Skills" title="What I work with" />

        <dl className="mt-8 border-t border-line">
          {skills.map((group) => (
            <LedgerRow key={group.label} label={group.label}>
              {group.items.join(", ")}
            </LedgerRow>
          ))}
        </dl>
      </Container>
    </section>
  );
}
