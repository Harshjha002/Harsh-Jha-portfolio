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
  /** Real code, copied from the public repo at a fixed commit. */
  code: { text: string; note: string; href: string };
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
  /** The one large line of the project's panel. */
  line?: string;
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
      "A wallet API where balances are never stored. They are calculated from a permanent, double-entry ledger.",
    github: "https://github.com/Harshjha002/nivora-ledger",
    live: "https://nivora-ledger.vercel.app/api-docs/",
    caseStudy: {
      problem:
        "Many wallet projects keep a mutable balance field. Under concurrent requests it can drift, it leaves no audit trail, and a failure halfway through a transfer is hard to recover from.",
      approach:
        "Every transfer writes a debit and a credit in one MongoDB transaction, so both happen or neither does. Entries are never edited. Each request carries a unique key, so a retry can't move money twice.",
      hardest:
        "Two transfers from the same account at the same moment can both read the old balance and both pass the funds check. Each transfer increments a transferVersion field on the sender inside the transaction, which makes MongoDB serialise concurrent transfers from that account.",
      result: [
        "43 automated tests (Jest and Supertest) against a MongoDB replica set in memory.",
        "One test fires 5 full-balance transfers from one account at once: exactly 1 succeeds and the balance never goes negative.",
        "Another test retries a transfer with the same key and checks the balance is unchanged.",
        "GitHub Actions runs lint and tests on every push, and publishes a Docker image from main.",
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
      code: {
        text: `const lockedAccount = await Account.findOneAndUpdate(
  {
    _id: fromAccount,
    status: "ACTIVE",
  },
  {
    $inc: {
      transferVersion: 1,
    },
  },
  {
    new: true,
    session,
  },
);`,
        note: "Every transfer changes this number on the sender first, so two transfers from one account can't both use the same old balance.",
        href: "https://github.com/Harshjha002/nivora-ledger/blob/ee970a09a10f3c61c37303820e637fc63d49a367/src/services/transaction.service.js#L326-L340",
      },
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
      "Chat with Gemini or local models through Ollama. Keeps chat history and runs on the web or in the command line.",
    details: [
      "Each call sends the system prompt, the history and the new question. The question and reply are saved only after a reply arrives.",
    ],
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
    stack: ["Java", "Spring Boot", "PostgreSQL", "Redis", "Docker"],
    summary:
      "Wallet backend with JWT sign-in, email OTP verification, transfers and QR payments. Uses row locking and idempotency keys for transfers, and Redis for rate limiting.",
    line: "One goes first.\nOne waits.",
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
    stack: ["Java", "Spring WebFlux", "MongoDB", "Kafka"],
    summary:
      "Q&A backend with non-blocking Spring WebFlux APIs. Kafka events update question view counts in the background.",
    line: "Answer now.\nCount later.",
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
    stack: ["Java", "Spring Boot", "MySQL", "ShardingSphere"],
    summary:
      "Wallet transfers built as a multi-step Saga that can undo completed steps, with idempotency keys, row locking and a two-database sharding setup.",
    line: "One step fails.\nThe rest is undone.",
    github: "https://github.com/Harshjha002/nivora-wallet",
  },
];

export const featuredProject = projects.find((p) => p.section === "featured")!;
export const aiProjects = projects.filter((p) => p.section === "ai");
export const alsoBuiltProjects = projects.filter((p) => p.section === "also-built");
