import { profile } from "@/lib/profile";
import AllFound from "./AllFound";
import { Container, ExternalLink, LedgerRow, SectionHeading, sectionSpacing } from "./ui";

export default function Contact() {
  const { contact, links } = profile;
  const linkStyle = "underline decoration-line decoration-1 underline-offset-4 hover:decoration-accent";

  return (
    <section id="contact" aria-labelledby="contact-heading" className={sectionSpacing}>
      <Container>
        <SectionHeading id="contact-heading" number="07" label="Contact" title={contact.heading} hidden="contact" />

        <dl className="mt-8 border-t border-line">
          <LedgerRow label="Email">
            <a href={`mailto:${contact.email}`} className={linkStyle}>
              {contact.email}
            </a>
          </LedgerRow>
          <LedgerRow label="Phone">
            <a href={contact.phoneHref} className={`font-mono ${linkStyle}`}>
              {contact.phone}
            </a>
          </LedgerRow>
          <LedgerRow label="LinkedIn">
            <ExternalLink href={links.linkedin.href}>linkedin.com/in/harsh-jha-85722b254</ExternalLink>
          </LedgerRow>
        </dl>
        <AllFound />
      </Container>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-wrap justify-between gap-x-6 gap-y-2 py-6 text-sm text-muted">
        <p>
          <span className="font-mono">© {profile.footerYear}</span> {profile.name}
        </p>
        <a href={profile.resume} className="hover:text-ink">
          Resume (PDF)
        </a>
      </Container>
    </footer>
  );
}
