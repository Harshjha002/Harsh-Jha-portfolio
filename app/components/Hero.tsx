import { profile } from "@/lib/profile";
import { buttonStyles, Container, ExternalLink } from "./ui";

export default function Hero() {
  const { github, linkedin, leetcode } = profile.links;

  return (
    <section aria-labelledby="hero-heading" className="py-16 sm:py-24">
      <Container>
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted">
          {profile.name} <span aria-hidden="true">·</span> {profile.role}
        </p>
        <h1
          id="hero-heading"
          className="mt-5 max-w-[18ch] text-[2.5rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
        >
          {profile.hero.heading}
        </h1>
        <p className="mt-7 max-w-[60ch] text-lg leading-relaxed text-muted sm:text-xl">
          {profile.hero.text}
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#work" className={buttonStyles.primary}>
            See my work
          </a>
          <a href={profile.resume} className={buttonStyles.secondary}>
            Resume<span className="sr-only"> (PDF)</span>
          </a>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2" aria-label="Profiles">
          {[github, linkedin, leetcode].map((link) => (
            <li key={link.href}>
              <ExternalLink href={link.href}>{link.label}</ExternalLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
