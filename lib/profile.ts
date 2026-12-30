/**
 * Site-wide content. Edit text here; components read from this file.
 */

export type Link = {
  label: string;
  href: string;
};

export type SkillGroup = {
  label: string;
  items: string[];
};

export type EducationEntry = {
  dates: string;
  degree: string;
  institution: string;
};

export type LearningTrack = {
  topic: string;
  covered: string[];
  next: string[];
};

export const profile = {
  name: "Harsh Jha",
  role: "Python Full Stack Developer",
  siteUrl: "https://harsh-jha-theta.vercel.app",
  description:
    "Harsh Jha is a Python full stack developer (FastAPI, React, PostgreSQL) who builds software where money must be correct, including a double-entry ledger in Node.js, and is now adding AI to that work.",

  hero: {
    heading: "I build software where the numbers have to be right.",
    text: "At work I use FastAPI, React and PostgreSQL. I've also built a double-entry ledger in Node.js and automated mortgage-data collection. Now I'm adding AI to that.",
  },

  /**
   * The site has two sides: what people see, and the other me.
   * Hovering a line shows the second version. \n marks a line break.
   */
  twoSides: {
    hero: {
      seen: "I build\nsoftware where\nthe numbers\nhave to be right.",
      other: "I break\nsoftware until\nthe numbers\nhave to be right.",
      changed: ["break", "until"],
      otherText:
        "Send it twice. Send five at once. If the balance still holds, it ships.",
    },
    work: { seen: "Every transfer balances.", other: "I sent it twice. It moved once." },
    ai: { seen: "Now building with AI", other: "Still learning. Still breaking it." },
    contact: { seen: "Open to interesting conversations.", other: "Bring me something that breaks." },
    allFound: "You found all four. You look closely. I like that.",
  },

  resume: "/assets/Resume.pdf",

  links: {
    github: { label: "GitHub", href: "https://github.com/Harshjha002" },
    linkedin: {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/harsh-jha-85722b254/",
    },
    leetcode: { label: "LeetCode", href: "https://leetcode.com/u/Harsh884/" },
  },

  contact: {
    heading: "Open to interesting conversations.",
    email: "harshjha8453@gmail.com",
    phone: "+91 70027 14761",
    phoneHref: "tel:+917002714761",
  },

  footerYear: 2027,
} as const;

export const navLinks: Link[] = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export const skills: SkillGroup[] = [
  {
    label: "Main",
    items: ["Python", "FastAPI", "React", "TypeScript", "PostgreSQL"],
  },
  {
    label: "Also use",
    items: [
      "Node.js",
      "Express",
      "MongoDB",
      "Docker",
      "GitHub Actions",
      "AWS (EC2, S3)",
    ],
  },
  { label: "Have built with", items: ["Java", "Spring Boot"] },
  { label: "Learning", items: ["RAG", "LangChain", "LangGraph"] },
];

export const learning: LearningTrack = {
  topic: "LLM APIs and prompting",
  covered: ["Neural network basics", "Tokens", "Transformers"],
  next: ["RAG", "LangChain", "LangGraph"],
};

export const education: EducationEntry[] = [
  { dates: "2024 – 2026", degree: "MCA", institution: "Jain University" },
  {
    dates: "2020 – 2023",
    degree: "BCA",
    institution: "Girijananda Chowdhury University",
  },
];
