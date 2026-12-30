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

export type LearningStep = { name: string; state: "Covered" | "Learning now" | "Next" };

export const profile = {
  name: "Harsh Jha",
  role: "Full Stack AI Engineer",
  siteUrl: "https://harsh-jha-theta.vercel.app",
  description:
    "Full stack AI engineer working with Python, FastAPI, React and PostgreSQL, and building with Gemini and local models through Ollama.",

  hero: {
    heading: "I build software where the numbers have to be right.",
    text: "I work with FastAPI, React and PostgreSQL. I've built a double-entry ledger in Node.js and automated mortgage-data collection. Now I'm building AI into software too.",
  },

  /**
   * The site has two sides: the full stack developer, and the hidden AI builder.
   * Hovering a line shows the second version. \n marks a line break.
   */
  twoSides: {
    hero: {
      /** The headline in phrases of two lines. Each one turns over on its own. */
      phrases: [
        { seen: "I build\nsoftware where", other: "I ship\nsoftware fast." },
        { seen: "the numbers\nhave to be right.", other: "The numbers\nare still right." },
      ],
      /** The words of the hidden side that get an underline. */
      underlined: ["ship", "fast."],
      otherText: "AI helps me move faster. I still read, test and understand the code I ship.",
    },
    work: { seen: "Every transfer balances.", other: "I sent it twice. It moved once." },
    ai: { seen: "One chat. Two models.", other: "Gemini in the cloud. Ollama on my laptop." },
    contact: { seen: "Open to\ninteresting\nconversations.", other: "Bring me\na hard\nproblem." },
    allFound: "You found all four. You look closely. I like that.",
  },

  howIShip: {
    lines: ["I decide how it works.", "AI helps me build it faster.", "I test it until I trust it."],
    proof: "Nivora Ledger: 43 automated tests, including 5 transfers at once where only 1 succeeds.",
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

export const learningPath: LearningStep[] = [
  { name: "Neural networks", state: "Covered" },
  { name: "Tokens", state: "Covered" },
  { name: "Transformers", state: "Covered" },
  { name: "Prompting", state: "Learning now" },
  { name: "RAG", state: "Next" },
  { name: "LangChain", state: "Next" },
  { name: "LangGraph", state: "Next" },
];

export const education: EducationEntry[] = [
  { dates: "2024 – 2026", degree: "MCA", institution: "Jain University" },
  {
    dates: "2020 – 2023",
    degree: "BCA",
    institution: "Girijananda Chowdhury University",
  },
];
