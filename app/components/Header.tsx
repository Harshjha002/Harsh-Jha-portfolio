import Link from "next/link";
import { navLinks, profile } from "@/lib/profile";
import HeaderShell from "./HeaderShell";
import ScrollProgress from "./ScrollProgress";
import SideSwitch from "./SideSwitch";
import { Container } from "./ui";

export default function Header() {
  return (
    <>
      {/* Sticky from sm up; on mobile it scrolls away. */}
      <HeaderShell className="relative z-20 border-b border-line bg-paper sm:sticky sm:top-0">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-paper focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        {/* Mobile: name + Resume on row 1, links on row 2. From sm: one row. */}
        <Container className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 sm:gap-x-6 sm:py-4">
          <Link href="/" className="mr-auto font-heading text-lg font-semibold tracking-tight">
            {profile.name}
          </Link>
          <nav aria-label="Main" className="order-last w-full sm:order-0 sm:w-auto">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-block py-2 hover:text-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <SideSwitch />
          <a
            href={profile.resume}
            className="inline-flex min-h-9 items-center rounded-[4px] border border-ink px-3 text-[0.95rem] font-medium hover:bg-ink hover:text-paper"
          >
            Resume
            <span className="sr-only"> (PDF)</span>
          </a>
        </Container>
      </HeaderShell>
      {/* Outside the header, so its colour can react to whatever is under it. */}
      <ScrollProgress />
    </>
  );
}
