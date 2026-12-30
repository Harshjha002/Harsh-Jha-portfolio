export type ExperienceEntry = {
  dates: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  stack: string[];
};

/** Newest first. */
export const experience: ExperienceEntry[] = [
  {
    dates: "Oct 2026 – Present",
    role: "Full Stack Developer",
    company: "Airtech Solutions",
    location: "Navi Mumbai",
    summary:
      "ERP for quotations, contracts, serial-level stock and rental billing. Built with AI-assisted development.",
    stack: ["FastAPI", "React", "TypeScript", "PostgreSQL"],
  },
  {
    dates: "Aug – Dec 2025",
    role: "Backend & Automation Engineer Intern",
    company: "Invicto Labs",
    location: "Bangalore",
    summary:
      "Node.js/Puppeteer automation that collects mortgage data from 100+ U.S. county websites, with Express APIs to run and monitor jobs.",
    stack: ["Node.js", "Puppeteer", "Express"],
  },
  {
    dates: "Jan – Jul 2025",
    role: "Full Stack Developer Intern",
    company: "TRIOT Solutions",
    location: "Remote",
    summary: "React frontend and Spring Boot APIs for a ride-booking platform.",
    stack: ["React", "Spring Boot"],
  },
];
