import { learning } from "@/lib/profile";
import { Container, LedgerRow, SectionHeading, sectionSpacing, StatusLabel } from "./ui";

export default function Learning() {
  return (
    <section aria-labelledby="learning-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading
          id="learning-heading"
          number="02"
          label="AI work"
          title={learning.topic}
          aside={<StatusLabel status="Learning" />}
        />
        <dl className="mt-8 border-t border-line">
          <LedgerRow label="Covered so far">{learning.covered.join(", ")}</LedgerRow>
          <LedgerRow label="Next">{learning.next.join(", ")}</LedgerRow>
        </dl>
      </Container>
    </section>
  );
}
