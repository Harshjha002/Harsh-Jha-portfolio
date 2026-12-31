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

export const profile = {
  name: "Harsh Jha",
  role: "Python Full Stack Developer",
  siteUrl: "https://harsh-jha-theta.vercel.app",
  description:
    "Python full stack developer working with FastAPI, React and PostgreSQL. Projects include a double-entry ledger and a chatbot for Gemini and local models.",

  hero: {
    heading: "I build software where the numbers have to be right.",
    text: "I work on a live ERP where every bill and every stock count has to match. FastAPI, React and PostgreSQL, every day.",
  },

  /**
   * The site has two sides. Hovering a line shows the second version. \n marks a line break.
   */
  twoSides: {
    hero: {
      /** The first two lines turn over. The rest of the headline is the same on both sides. */
      seen: "I build\nsoftware where",
      other: "I ship\nsoftware fast, but",
      rest: "the numbers\nhave to be right.",
      /** The words of the hidden side that get an underline. */
      underlined: ["ship", "fast"],
      otherText: "Send it twice. Send five at once. The balance still holds.",
    },
    work: { seen: "Sent twice.\nMoved once.", other: "Every\ntransfer balances." },
    ai: { seen: "One chat.\nTwo models.", other: "Gemini in the cloud.\nOllama on my laptop." },
    contact: { seen: "Open to\ninteresting conversations.", other: "Bring me\na hard problem." },
    allFound: "You found all four. You look closely. I like that.",
  },

  howIShip: {
    lines: ["I work out what can go wrong.", "I build it, then try to break it.", "I ship it when the tests agree."],
    proof: "Nivora Ledger has 43 automated tests. In one, 5 transfers arrive together and only 1 gets through.",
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
  { label: "GenAI", items: ["Gemini API", "Ollama", "Streamlit"] },
  { label: "Learning", items: ["RAG", "LangChain", "LangGraph"] },
];

export const education: EducationEntry[] = [
  { dates: "2024 – 2026", degree: "MCA", institution: "Jain University" },
  {
    dates: "2020 – 2023",
    degree: "BCA",
    institution: "Girijananda Chowdhury University",
  },
];
