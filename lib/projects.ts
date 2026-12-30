/**
 * Project content. Components read from this file; edit text here.
 *
 * section:
 *  - "featured"   → the Nivora Ledger case study (one entry)
 *  - "ai"         → "Now building with AI"
 *  - "also-built" → compact rows under "Also built"
 *
 * status: anything unfinished must be "In progress".
 */

export type ProjectStatus = "Done" | "In progress";

export type ProjectSection = "featured" | "ai" | "also-built";

export type PrimaryStack = "Python" | "Node.js" | "Java" | "React";

export type CaseStudy = {
  problem: string;
  approach: string;
  hardest: string;
  result: string[];
  /** Steps of a transfer request, in order. */
  flow: string[];
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  section: ProjectSection;
  status: ProjectStatus;
  primaryStack: PrimaryStack;
  /** Every technology the project really uses. */
  stack: string[];
  /** One honest line. */
  summary: string;
  /** Extra detail lines, shown where the section has room. */
  details?: string[];
  github: string;
  live?: string;
  caseStudy?: CaseStudy;
};

export const projects: Project[] = [
  // ─────────────────────────────────────────────────────
  // FEATURED
  // Facts here come only from the public README:
  // https://github.com/Harshjha002/nivora-ledger
  // ─────────────────────────────────────────────────────
  {
    slug: "nivora-ledger",
    title: "Nivora Ledger",
    subtitle: "Double-entry ledger and wallet API",
    year: "2026",
    section: "featured",
    status: "Done",
    primaryStack: "Node.js",
    stack: ["Node.js", "Express", "MongoDB", "Zod", "JWT", "Jest", "Docker", "GitHub Actions"],
    summary:
      "A wallet API where balances are never stored. They are derived from an append-only, double-entry ledger.",
    github: "https://github.com/Harshjha002/nivora-ledger",
    live: "https://nivora-ledger.vercel.app/api-docs/",
    caseStudy: {
      problem:
        "Many wallet projects keep a mutable balance field. Under concurrent requests it can drift, it leaves no audit trail, and a failure halfway through a transfer is hard to recover from.",
      approach:
        "Every transfer writes a DEBIT entry and a CREDIT entry inside one MongoDB transaction, so both happen or neither does. Entries are immutable; corrections are new offsetting entries. Balances are summed from the ledger on every read, and money is stored as whole paise. Each money-moving request needs an Idempotency-Key header, so a retried request returns the original result instead of moving money twice.",
      hardest:
        "Two transfers from the same account at the same moment can both read the old balance and both pass the funds check. Each transfer increments a transferVersion field on the sender inside the transaction, which makes MongoDB serialise concurrent transfers from that account.",
      result: [
        "43 automated tests (Jest and Supertest) against a MongoDB replica set in memory.",
        "One test fires 5 full-balance transfers from one account at once: exactly 1 succeeds and the balance never goes negative.",
        "Another test retries a transfer with the same key and checks the balance is unchanged.",
        "CI on GitHub Actions runs lint and tests on every push and publishes a Docker image.",
      ],
      flow: [
        "Auth: JWT + blacklist check",
        "Validate body (Zod)",
        "Idempotency-Key seen? Return cached result",
        "Start transaction, lock sender (transferVersion)",
        "Check balance from ledger",
        "Write DEBIT + CREDIT",
        "Commit",
      ],
    },
  },

  // ─────────────────────────────────────────────────────
  // NOW BUILDING WITH AI
  // ─────────────────────────────────────────────────────
  {
    slug: "genai-chatbot",
    title: "GenAI Chatbot",
    subtitle: "Chat app with a switchable model provider",
    year: "2026",
    section: "ai",
    status: "In progress",
    primaryStack: "Python",
    stack: ["Python", "Streamlit", "Gemini API", "Ollama"],
    summary:
      "Chat with the Gemini API or local models through Ollama, switching provider without changing the app.",
    details: ["Switchable provider", "Chat history", "Web (Streamlit) and command-line versions"],
    github: "https://github.com/Harshjha002/cli_chatbot_gemini_ai",
  },

  // RAG project slot (February). Uncomment and fill in when it exists.
  // {
  //   slug: "rag-project",
  //   title: "",
  //   subtitle: "",
  //   year: "2027",
  //   section: "ai",
  //   status: "In progress",
  //   primaryStack: "Python",
  //   stack: ["Python"],
  //   summary: "",
  //   github: "",
  // },

  // ─────────────────────────────────────────────────────
  // ALSO BUILT
  // ─────────────────────────────────────────────────────
  {
    slug: "nivora-finance",
    title: "Nivora Finance",
    subtitle: "Digital wallet backend",
    year: "2026",
    section: "also-built",
    status: "Done",
    primaryStack: "Java",
    stack: ["Java", "Spring Boot", "Spring Security", "PostgreSQL", "Redis", "Docker"],
    summary:
      "Wallet backend with JWT and OTP sign-in, money transfers and QR payments, using pessimistic locking and idempotency keys for transfers and Redis for rate limiting.",
    github: "https://github.com/Harshjha002/nivora-finance-backend",
  },
  {
    slug: "nivora-ask",
    title: "Nivora Ask",
    subtitle: "Event-driven Q&A backend",
    year: "2026",
    section: "also-built",
    status: "Done",
    primaryStack: "Java",
    stack: ["Java", "Spring WebFlux", "MongoDB", "Kafka", "Elasticsearch"],
    summary:
      "Q&A backend with non-blocking Spring WebFlux APIs, Kafka events for async work, and Elasticsearch for full-text search.",
    github: "https://github.com/Harshjha002/Nivora-Ask",
  },
  {
    slug: "nivora-wallet",
    title: "Nivora Wallet",
    subtitle: "Wallet transfers with the Saga pattern",
    year: "2026",
    section: "also-built",
    status: "Done",
    primaryStack: "Java",
    stack: ["Java", "Spring Boot", "Spring Data JPA", "MySQL", "ShardingSphere"],
    summary:
      "Wallet transfers as a multi-step Saga with idempotency keys and database locking, plus basic sharding with ShardingSphere.",
    github: "https://github.com/Harshjha002/nivora-wallet",
  },
];

export const featuredProject = projects.find((p) => p.section === "featured")!;
export const aiProjects = projects.filter((p) => p.section === "ai");
export const alsoBuiltProjects = projects.filter((p) => p.section === "also-built");
