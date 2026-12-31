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
      "I work on an ERP that takes a rental from enquiry to bill. It handles pro-rata charges, GST estimates and stock by serial number, and the server checks permissions for 8 user roles.",
    stack: ["FastAPI", "React", "TypeScript", "PostgreSQL"],
  },
  {
    dates: "Aug – Dec 2025",
    role: "Backend & Automation Engineer Intern",
    company: "Invicto Labs",
    location: "Bangalore",
    summary:
      "Built automation that collects mortgage data from 100+ U.S. county websites, and the APIs to start and monitor each job.",
    stack: ["Node.js", "Puppeteer", "Express"],
  },
  {
    dates: "Jan – Jul 2025",
    role: "Full Stack Developer Intern",
    company: "TRIOT Solutions",
    location: "Remote",
    summary: "Built React screens and Spring Boot APIs for a ride-booking platform.",
    stack: ["React", "Spring Boot"],
  },
];
