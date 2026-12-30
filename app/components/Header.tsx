import Link from "next/link";
import { navLinks, profile } from "@/lib/profile";
import { Container } from "./ui";

export default function Header() {
  return (
    <header className="border-b border-line">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-paper focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
          {profile.name}
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="py-2 hover:text-accent">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={profile.resume}
                className="inline-flex min-h-9 items-center rounded-[4px] border border-ink px-3 font-medium hover:bg-ink hover:text-paper"
              >
                Resume
                <span className="sr-only"> (PDF)</span>
              </a>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}
