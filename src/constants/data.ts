import {
  Education,
  Experience,
  Project,
  Skill,
  SkillDepth,
  SkillDomain,
  SkillLayer,
} from "@/types";

export const domainPath = "https://kelvinyou.vercel.app";

export const experiences: Experience[] = [
  {
    id: "dtcpay",
    title: "Frontend Engineer",
    company: "dtcpay",
    companyUrl: "https://www.dtcpay.com/",
    location: "Kuala Lumpur, Malaysia",
    type: "Full-time",
    startDate: "2025-7-7",
    endDate: undefined,
    description: "Payments platform: consumer wallet and business portal.",
    responsibilities: [
      // Strongest proof first; the homepage and chat cards show only the first
      // three. Ownership wording matters: teammates built most of the case
      // review backend, and the cross-currency split was designed together.
      // No production volumes, vendor names or unlaunched products here.
      "Case review (KYT): most of the front end the compliance team uses to review and decide on suspicious transactions.",
      "Cross-currency batch payments: most of the front end. One file pays many people, in three steps instead of five.",
      "E2E test platform: built from zero. AI writes the tests, scripts rerun them, and I check the proof.",
      "Backend in Kotlin and Spring Boot: prize delivery with retries, approval guards and part of name masking.",
      "Faster builds: median frontend CI time from about 7.5 to about 3 minutes.",
    ],
    skills: [
      "React",
      "TypeScript",
      "Kotlin",
      "Spring Boot",
      "Playwright",
      "Maestro",
      "Payment Systems",
      "Compliance (KYT)",
    ],
    logo: "/images/companies/dtcpay.jpeg",
    // Roles link no blog posts: posts describe generic patterns and must not
    // be tied to an employer (owner, 2026-12-30). Projects still link theirs.
  },
  {
    id: "simpletruss",
    title: "Frontend Engineer",
    company: "Simpletruss",
    companyUrl: "https://www.simpletruss.com/",
    location: "Kuala Lumpur, Malaysia",
    type: "Full-time",
    startDate: "2024-6-10",
    endDate: "2025-7-7",
    description:
      "Vendor SaaS (LessenPro) for Lessen, a US property-services operator.",
    // No percentages: none of them was ever measured. Each bullet is a
    // mechanism the owner can walk through in an interview instead.
    responsibilities: [
      "Built and owned the shared React component library (TypeScript, Storybook) behind LessenPro's screens.",
      "Replaced refetchQueries with Apollo cache.modify writes, so new tickets skip a full list refetch.",
      "Built the vendor lead flow: accepting jobs, file uploads, and a gallery that previews images, video and PDFs the same way on Chrome and Safari.",
    ],
    skills: [
      "React",
      "TypeScript",
      "GraphQL",
      "Apollo Client",
      "Zustand",
      "Material UI",
      "Storybook",
    ],
    logo: "/images/companies/simpletruss.jpeg",
    projects: [
      {
        title: "LessenPro",
        description:
          "Scheduling engine, vendor coordination, maintenance tracking.",
        demo: "https://www.lessenpro.com/",
        techStacks: [
          "React",
          "TypeScript",
          "GraphQL",
          "Material UI",
          "Apollo Client",
        ],
      },
    ],
  },
  {
    id: "beyondsoft",
    title: "Frontend Developer",
    company: "Beyondsoft (Tencent)",
    companyUrl: "https://www.beyondsoft.com/",
    location: "Kuala Lumpur, Malaysia",
    type: "Full-time",
    startDate: "2023-7-31",
    endDate: "2024-6-7",
    description:
      "Game analytics platform (DataBrain) for Tencent's Level Infinite.",
    // Provenance: the owner's own 2025 write-up plus details the owner
    // confirmed. Every bullet must trace to one of those (docs/content-guide.md).
    responsibilities: [
      "Built JSON-configured charts with the backend team: a new chart needs a config, not a new page.",
      "Shipped 15+ features in a qiankun micro-frontend (React, Umi, Ant Design), mostly configurable dashboards.",
      "Cut re-renders on 100K-row tables with Web Worker parsing, infinite scroll and memoized charts.",
      "Delivered from Chinese-language specs with Tencent product and engineering teams across time zones.",
    ],
    skills: [
      "React",
      "TypeScript",
      "Redux",
      "Ant Design",
      "Umi",
      "qiankun",
      "Web Workers",
      "Jest",
    ],
    logo: "/images/companies/beyondsoft.jpeg",
    projects: [
      {
        title: "Databrain Global",
        description:
          "Real-time player analytics. 100K+ row datasets, complex filters, interactive dashboards.",
        demo: "https://databrain-global.intlgame.com/",
        techStacks: ["React", "Umi.js", "Ant Design", "TypeScript", "Go"],
      },
    ],
  },
  {
    id: "finexus",
    title: "Java Software Engineer Intern",
    company: "Finexus (Fintech)",
    companyUrl: "https://www.finexusgroup.com/",
    location: "Kuala Lumpur, Malaysia",
    type: "Internship",
    startDate: "2023-2-1",
    endDate: "2023-7-31",
    description:
      "Legacy fintech Java applications: new payment features, test coverage, deployment scripts.",
    // Provenance: the owner-confirmed 2023 entry. No metric is listed because
    // none was measured; the HikariCP post is a general technique note and is
    // not linked from this role.
    responsibilities: [
      "Extended legacy Java applications with payment processing features, with unit and integration tests.",
      "Shell scripts to automate Tomcat deployments and streamline release configuration.",
    ],
    skills: [
      "Java",
      "Oracle SQL",
      "Servlets",
      "JSP",
      "Tomcat",
      "Shell Scripting",
      "SOAP",
    ],
    logo: "/images/companies/finexus-icon.png",
  },
  {
    id: "techtics",
    title: "Software Engineer Intern",
    company: "Techtics (Web3)",
    companyUrl: "https://www.techtics.io/",
    location: "Kuala Lumpur, Malaysia",
    type: "Internship",
    startDate: "2020-10-1",
    endDate: "2021-1-31",
    description:
      "Ethereum dApp with MetaMask signing, plus a jQuery → React rebuild of the legacy frontend.",
    // Provenance: the owner-confirmed 2023 entry. The reentrancy post is a
    // general technique note and is not linked from this role.
    responsibilities: [
      "Migrated the legacy jQuery frontend to React.",
      "Built a dApp connecting Solidity smart contracts to MetaMask for transaction signing.",
      "Real-time exchange-rate feeds, authentication flows and REST APIs for transaction management.",
    ],
    skills: [
      "React",
      "TypeScript",
      "Solidity",
      "MetaMask",
      "Laravel",
      "Node.js",
      "Express",
    ],
    logo: "/images/companies/techtics.png",
  },
];

const profilePhotoPath = "/images/profile-portrait.png";

export const personalInfo = {
  name: "Kelvin You",
  // Single source for the positioning line: the default /resume (ai-product
  // variant), the hero role line (en), OG image, manifest, JSON-LD jobTitle
  // and the chat's grounding all read these three fields.
  title: "Software Engineer · Payments & LLM Agents",
  /** The hero's one sentence. Every clause is a claim the resume makes. */
  lead: "I build payment and compliance features at dtcpay, in React, TypeScript and Kotlin. On my own time I build LLM agents where code, not the model, makes the final call.",
  fullname: "Kelvin You Kok Eng",
  contact: {
    email: "ykekelvin0220@gmail.com",
    linkedin: "https://www.linkedin.com/in/kelvinyou2001",
    github: "https://github.com/KelvinYou",
    personalWebsite: domainPath,
    location: "Kuala Lumpur, Malaysia",
  },
  profilePicture: profilePhotoPath,
  profileAvatar: profilePhotoPath,
  memoji: "/images/memoji.png",
  summary:
    "Software engineer on dtcpay's production payments platform: case review and batch payments in React and TypeScript, backend features in Kotlin. On my own time I build LLM agents on the Claude Agent SDK (MCP, hybrid RAG, evaluations) where code decides what gets released. 3+ years across fintech, SaaS and analytics.",
};

/**
 * Source: recon-assistant evals/reports/2026-12-06-template.md, cases RC-03 and
 * RC-04. Amounts and routes are copied from the report, not illustrative.
 */
export const reconSamples: {
  id: string;
  reference: string;
  posts: boolean;
  decision: string;
  lines: [label: string, amount: string][];
}[] = [
  {
    id: "RC-03",
    reference: "INV-1203",
    posts: true,
    decision: "Matched",
    lines: [
      ["Expected after 2.20% fee", "MYR 97.80"],
      ["Received", "MYR 97.80"],
    ],
  },
  {
    id: "RC-04",
    reference: "INV-1204",
    posts: false,
    decision: "Sent to a person",
    lines: [
      ["Expected after 2.20% fee", "MYR 97.80"],
      ["Received", "MYR 96.00"],
      ["Short by", "MYR 1.80"],
    ],
  },
];

/** The two posts the homepage shows under Notes, beside a reference design. */
export const homeNotes = [
  { kind: "incident", slug: "idempotency-check-against-the-wrong-clock" },
  { kind: "build", slug: "why-my-analysts-argue-before-answering" },
] as const;

export type SocialId = "github" | "linkedin" | "email";

// Single owner for the outbound links. The hero, the contact section, and the
// footer all render these; they used to keep three separate hardcoded copies
// that drifted. Icons live in the component (this module stays React-free).
export const socialLinks: {
  id: SocialId;
  label: string;
  href: string;
  external: boolean;
}[] = [
  {
    id: "github",
    label: "GitHub",
    href: personalInfo.contact.github,
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: personalInfo.contact.linkedin,
    external: true,
  },
  {
    id: "email",
    label: "Email",
    href: `mailto:${personalInfo.contact.email}`,
    external: false,
  },
];

/**
 * Ordered newest-first — the highest credential leads and takes the heavier
 * rule, the same weighting the experience and projects ledgers use.
 */
export const educations: Education[] = [
  {
    degree: "Software Engineering (Honours)",
    level: "Bachelor (Hons)",
    institution: "Tunku Abdul Rahman University of Management and Technology",
    institutionUrl: "https://tarc.edu.my/",
    location: "Kuala Lumpur, Malaysia",
    startDate: "2021-6-20",
    endDate: "2023-7-31",
    focus:
      "Distributed systems, parallel computing and performance optimization, carried through 15+ builds — blockchain dApps, mobile apps, graphics.",
    cgpa: "3.72",
    honor: { label: "Dean's List", detail: "top 10% of cohort" },
    achievements: [
      "Final year project — an offline-first travel guide app, built as a two-person team",
      "Earned the Finexus (fintech) internship on university recommendation",
    ],
    coursework: {
      core: [
        "Data Structures & Algorithms",
        "Distributed Systems",
        "Parallel Computing",
        "Human-Computer Interaction",
        "Graphics Programming",
      ],
      electives: [
        "Mobile Development (Flutter)",
        "Blockchain Development (Solidity)",
        "Data Science (Python)",
      ],
    },
    logo: "/images/institutions/tarumt.png",
    techStacks: [
      "Java",
      "Flutter",
      "C++",
      "TypeScript",
      "ReactJS",
      "Linux",
      "Python",
      "Git",
    ],
  },
  {
    degree: "Computer Science",
    level: "Diploma",
    institution: "Tunku Abdul Rahman University of Management and Technology",
    institutionUrl: "https://tarc.edu.my/",
    location: "Kuala Lumpur, Malaysia",
    startDate: "2019-5-28",
    endDate: "2021-5-31",
    focus:
      "Where the fundamentals came from: object-oriented Java, then down to C and assembly, against a full mathematics track.",
    cgpa: "3.7439",
    achievements: [],
    coursework: {
      core: [
        "Object-Oriented Programming (Java)",
        "C & Assembly",
        "Algebra",
        "Calculus",
        "Statistics",
        "Discrete Mathematics",
      ],
    },
    logo: "/images/institutions/tarumt.png",
    techStacks: [
      "C lang",
      "Java",
      "C++",
      "html",
      "css",
      "JavaScript",
      "Linux",
      "Git",
    ],
  },
];

/**
 * Ordered newest-first. `/projects` regroups these by `kind`; the homepage
 * lifts the three marked `featured`.
 */
export const projects: Project[] = [
  {
    id: "multi-agent-stock-analysis",
    title: "Multi-Agent Stock Analysis",
    kind: "system",
    featured: true,
    pitch:
      "Four AI analysts debate a stock before a verdict. It has not beaten buy-and-hold.",
    claim:
      "An equity research tool. Four agents cover fundamentals, technicals, sentiment and macro, each on its own MCP server; a debate stage tests their views and a synthesizer writes the verdict. Signals are validated walk-forward against a frozen holdout, with Wilson intervals and a deflated Sharpe. After costs, it has not beaten buy-and-hold.",
    // Lead number from repos/ai-stock-analysis/reports/analysis/2026-11-08-filings-rag-eval
    // (hybrid mode, n=30). The earlier "1.32 Sharpe" came from a single-ticker
    // AAPL momentum rule, not this pipeline, and read as the pipeline's result.
    // The 10/12 figure is from docs/momentum-factor-sweep-aapl-2026-08-17.md,
    // net of cost, never gross.
    outcome: [
      {
        value: "93%",
        label: "retrieval hit@5 on SEC filings (10 questions × 3 companies)",
      },
      {
        value: "10/12",
        label: "tickers net-positive after costs of 30 bps per side",
      },
    ],
    links: {
      repo: "https://github.com/KelvinYou/ai-stock-analysis",
      demo: "https://ai-stock-analysis-rosy.vercel.app",
    },
    access: "public",
    year: 2026,
    techStacks: [
      "Python",
      "Claude Agent SDK",
      "MCP",
      "RAG",
      "Multi-agent Systems",
      "Walk-forward Backtesting",
      "Pydantic",
      "FastAPI",
    ],
    // Ordered as an argument, not by date: the architecture, then the result it
    // produced, then the two method posts that make the result checkable.
    blogSlugs: [
      "why-my-analysts-argue-before-answering",
      "signal-loses-to-buy-and-hold",
      "deflated-sharpe-and-the-strategy-search",
      "outcome-memory-lookahead-bias",
      "from-impressive-table-to-evidence-first",
    ],
  },
  {
    id: "personal-os",
    example: {
      kind: "flow",
      caption: "How the record and the judgement are split",
      inputs: ["Daily notes", "Sleep", "Training"],
      steps: [
        { icon: "record", title: "Code", note: "Keeps CSVs" },
        {
          icon: "agent",
          title: "Agent",
          note: "Judges; thresholds are context",
        },
      ],
    },
    title: "Personal-OS",
    kind: "system",
    pitch:
      "A personal agent system that plans from my own records and tracks each session's cost.",
    claim:
      "A personal agent system for planning and review. Code keeps the record and agents do the judging: daily notes, sleep and training data land in plain CSVs, and threshold crossings reach the agent as context, not as automatic rules. A local Agent board shows which Codex and Claude Code sessions are waiting on me, and gives each finished one a cost and a 1–10 value score.",
    outcome: [{ value: "20+", label: "agent skills maintained in the repo" }],
    links: { repo: "https://github.com/KelvinYou/personal-os" },
    access: "public",
    year: 2026,
    techStacks: [
      "Claude Code",
      "MCP",
      "LLM Integration",
      "Multi-agent Systems",
      "Python",
      "TypeScript",
      "Agent Skills",
    ],
    blogSlugs: [
      "the-one-rule-my-agent-cannot-override",
      "an-agent-that-audits-my-other-agents",
    ],
  },
  {
    id: "recon-assistant",
    example: {
      kind: "match",
      caption: "Golden cases RC-03 and RC-04 from the eval report",
      sides: ["After 2.20% fee", "Received"],
      rows: reconSamples.map(({ reference, decision, lines }) => ({
        title: reference,
        status: decision,
        ledger: lines[0][1],
        bank: lines[1][1],
        gap: lines[2]?.[1],
      })),
    },
    title: "Reconciliation Assistant",
    kind: "system",
    featured: true,
    pitch:
      "Matches bank records to a ledger. Code makes every decision; the model only explains.",
    claim:
      "A bank-to-ledger reconciliation tool. Code owns every money decision, including fees, splits, FX tolerance and installment rounding; a model only explains each match or exception and cites line IDs. I wrote the 15 golden cases before the matcher, and building the matcher exposed a contradiction in the cases themselves.",
    // Source: KelvinYou/recon-assistant evals/reports/2026-12-06-template.md and
    // its CI job. The set is self-written and the passing explainer is the
    // template baseline; the Claude explainer has no recorded run yet, so no
    // model number belongs here until its report exists.
    outcome: [
      {
        value: "15/15",
        label:
          "self-written golden cases pass in CI (template baseline, no model run yet)",
      },
    ],
    links: { repo: "https://github.com/KelvinYou/recon-assistant" },
    access: "public",
    year: 2026,
    techStacks: [
      "Python",
      "Evals",
      "Claude API",
      "Prompt-injection Tests",
      "GitHub Actions",
    ],
    blogSlugs: ["the-code-under-test-found-the-bug-in-its-golden-set"],
  },
  {
    id: "ptib",
    production: true,
    title: "PTIB",
    kind: "product",
    featured: true,
    pitch:
      "A tuition centre's public site and multi-tenant back office, built and run solo.",
    claim:
      "A public site and back office for a tuition centre in Rawang, built and run solo. The site covers timetable, tutors and branches. The back office is multi-tenant, with role-based portals, Stripe billing and QR attendance; row-level security in Supabase keeps each centre's students private.",
    // No outcome on purpose: the earlier "$500 MRR from 3 pilot centres" and
    // "5 hrs admin saved" figures no longer hold (owner, 2026-11-20) and have
    // not been re-confirmed. Add one here only with a source.
    links: { demo: "https://ptib.vercel.app/" },
    access: "public",
    year: 2025,
    techStacks: [
      "Next.js",
      "TailwindCSS",
      "Supabase",
      "PostgreSQL",
      "Stripe",
      "Shadcn",
      "React",
    ],
  },
  {
    id: "personal-website",
    // The title stays "Personal Website": the frontend resume selects it by
    // title (resume-profile.ts throws on an unknown one).
    title: "Personal Website",
    unlisted: true,
    kind: "product",
    pitch: "The model never writes a number or a link a visitor sees.",
    claim:
      "This site, with a grounded assistant: every answer is one forced tool call that may only pick record ids, and the server fills each card from the site's data — so the model never writes a number or a link a visitor sees. Next.js App Router, MDX blog, three languages.",
    // Source: scripts/chat-eval.ts, 2026-11-29, gemini-3.5-flash-lite
    // (docs/ai-chat.md#eval). The set is self-written, and the label says so.
    outcome: [
      {
        value: "94/96",
        label:
          "eval checks passed: 32 self-written questions × 3 runs, incl. prompt injection, zh/ms and multi-turn",
      },
    ],
    links: {
      repo: "https://github.com/KelvinYou/portfolio-website",
      demo: "https://kelvinyou.vercel.app/",
    },
    access: "public",
    year: 2026,
    techStacks: [
      "Next.js",
      "AI SDK",
      "Tool Calling",
      "Playwright",
      "TypeScript",
    ],
    // `why-i-wont-put-agentic-ai-on-my-resume` belongs here rather than under
    // Personal-OS: the subject is this file's own skill tiers, not the agents.
    blogSlugs: ["why-i-wont-put-agentic-ai-on-my-resume"],
  },
  {
    id: "travel-guide",
    example: {
      kind: "flow",
      caption: "Booking states in the app's code",
      steps: [
        { icon: "clock", title: "Pending", note: "Waiting for a reply" },
        { icon: "check", title: "Accepted", note: "Guide says yes" },
        { icon: "check", title: "Completed", note: "Tour done" },
      ],
      exits: ["Rejected", "Canceled", "Refunded"],
    },
    title: "Travel Guide",
    kind: "coursework",
    pitch: "A Flutter app for booking tour guides, chatting and rating them.",
    claim:
      "Final-year capstone: a Flutter app for booking tour guides. Travellers book a package or send an instant order from their current location, then chat with the guide and leave a rating. Bookings are tracked on Firebase from pending to completed, rejected, canceled or refunded.",
    links: { repo: "https://github.com/KelvinYou/fyp_tour_guide_app" },
    access: "public",
    year: 2023,
    techStacks: ["Flutter", "Dart", "Firebase"],
  },
  {
    id: "automated-market-maker",
    example: {
      kind: "pool",
      caption: "Worked from the contract's formula, 0.3% fee",
      tokens: ["CAY", "KEN"],
      states: [
        { label: "Before", amounts: ["1,000", "1,000"], left: 0.5 },
        { label: "After", amounts: ["1,100", "909.34"], left: 0.547 },
      ],
      result: "Swap 100 CAY, receive 90.66 KEN",
    },
    title: "Automated Market Maker",
    kind: "coursework",
    pitch: "A Uniswap V2-style token swap pool written in Solidity.",
    claim:
      "Uniswap V2-style constant-product AMM: Solidity liquidity pools, slippage protection, gas-optimised math.",
    links: { repo: "https://github.com/KelvinYou/amm-assignment" },
    access: "public",
    year: 2023,
    techStacks: [
      "Solidity",
      "Ethereum",
      "React",
      "MetaMask",
      "Smart Contracts",
    ],
  },
  {
    id: "edge-detection-system",
    example: {
      kind: "pipeline",
      caption: "Canny edges (OpenCV) of my own photo in the repo",
      output: "/images/projects/edge-canny.svg",
      steps: [
        "Grayscale",
        "Gaussian blur",
        "Sobel gradients",
        "Non-max suppression",
        "Double threshold",
        "Hysteresis",
      ],
    },
    title: "Edge Detection System",
    kind: "coursework",
    pitch: "Canny edge detection written step by step, then run in parallel.",
    claim:
      "Canny edge detection written step by step in Python notebooks, then reworked with Dask and Python threading as a parallel computing assignment.",
    links: { repo: "https://github.com/KelvinYou/dspc-assignment" },
    access: "public",
    year: 2022,
    techStacks: ["Python", "Dask", "Threading"],
  },
  {
    id: "credit-card-fraud-detection",
    example: {
      kind: "bars",
      caption:
        "Test recall on a balanced sample of 10,000 rows, from the notebook",
      bars: [
        { label: "Random Forest", value: "99.8%", share: 0.998 },
        { label: "SVM", value: "99.3%", share: 0.993 },
        { label: "Logistic Regression", value: "94.7%", share: 0.947 },
      ],
    },
    title: "Credit Card Fraud Detection",
    kind: "coursework",
    pitch: "Five models compared on recall for card fraud.",
    claim:
      "Fraud detection on 1 million card transactions, 8.7% of them fraud. The notebooks resample to balanced classes and compare SVM, logistic regression, random forest, KNN and decision trees on recall as well as accuracy.",
    links: { repo: "https://github.com/KelvinYou/ds-assignment" },
    access: "public",
    year: 2022,
    techStacks: ["Python", "scikit-learn", "pandas", "Jupyter"],
  },
];

/** What /projects and the homepage show. */
export const listedProjects = projects.filter((project) => !project.unlisted);

export const certifications = [
  {
    name: "CCNA: Introduction to Networks",
    link: "https://www.credly.com/badges/fa38eb0b-43b0-4a2a-bdc0-da2a334c8738?source=linked_in_profile",
    issuingOrganization: "CISCO",
    issueDate: "2021-6-20",
  },
  {
    name: "Rust Workshop 2024 - Parallel Programming",
    link: "https://credsverse.com/credentials/af37b752-6f6d-4f6d-9368-34f56c1242e5",
    issuingOrganization: "",
    issueDate: "2024-4-25",
    pdf: `${domainPath}assets/pdf/rust-workshop-2024-parallel-programming.pdf`,
  },
];

/**
 * Every skill, carrying all three axes. This flat list is the single source of
 * truth; `skillGroups` (domain, for the resume) and `skillStack` (layer, for the
 * website) below are projections of it, so the two surfaces can present
 * different cuts without drifting apart.
 *
 * `depth` is not self-assessment — each value is checkable against data in this
 * same file. `shipped` means it appears in an `experiences[].skills` array or in
 * a project with paying users; `built` means a public repo of mine runs on it,
 * or it was built at work and never launched (React Native);
 * `coursework` means a 2022-23 assignment and nothing since; `gap` means
 * studied, never shipped.
 *
 * Three entries were dropped rather than re-tiered: "Agentic AI" (a buzzword
 * restatement of Multi-agent Systems + MCP, both of which are listed),
 * "AI-assisted Development" and "Prompt Engineering" (not falsifiable — the
 * same reason the soft-skills tab was deleted from the section).
 * Git and Vercel are assumed of any engineer, and Apollo Client is covered by
 * GraphQL and named in the role that used it (owner, 2026-12-30).
 */
export const skillList: Skill[] = [
  // Production — dtcpay, Simpletruss, and PTIB (paid pilot in
  // 2025; listed again as a shipped product, without revenue figures).
  { name: "TypeScript", domain: "core", layer: "interface", depth: "shipped" },
  { name: "React", domain: "core", layer: "interface", depth: "shipped" },
  {
    name: "React Native",
    domain: "core",
    layer: "interface",
    // Built at work as one of three main engineers; the app never launched.
    depth: "built",
  },
  { name: "Next.js", domain: "core", layer: "interface", depth: "shipped" },
  { name: "GraphQL", domain: "core", layer: "interface", depth: "shipped" },
  { name: "Kotlin", domain: "core", layer: "server", depth: "shipped" },
  { name: "Spring Boot", domain: "core", layer: "server", depth: "shipped" },
  { name: "PostgreSQL", domain: "data", layer: "server", depth: "shipped" },
  { name: "Supabase", domain: "data", layer: "server", depth: "shipped" },
  { name: "Playwright", domain: "tools", layer: "ops", depth: "shipped" },
  { name: "Maestro", domain: "tools", layer: "ops", depth: "shipped" },

  // My own systems — public repos, no paying users behind them.
  { name: "Python", domain: "core", layer: "server", depth: "built" },
  { name: "Node.js", domain: "core", layer: "server", depth: "built" },
  { name: "FastAPI", domain: "core", layer: "server", depth: "built" },
  { name: "Claude API", domain: "ai", layer: "ai", depth: "built" },
  { name: "Claude Agent SDK", domain: "ai", layer: "ai", depth: "built" },
  {
    name: "MCP (Model Context Protocol)",
    domain: "ai",
    layer: "ai",
    depth: "built",
  },
  { name: "Multi-agent Systems", domain: "ai", layer: "ai", depth: "built" },
  { name: "RAG", domain: "ai", layer: "ai", depth: "built" },
  { name: "LLM Evals", domain: "ai", layer: "ai", depth: "built" },
  { name: "Claude Code", domain: "ai", layer: "ai", depth: "built" },
  { name: "Docker", domain: "delivery", layer: "ops", depth: "built" },
  {
    name: "GitHub Actions (CI/CD)",
    domain: "delivery",
    layer: "ops",
    depth: "built",
  },

  // Coursework — 2022-23 capstone and assignments, nothing since.
  { name: "Flutter", domain: "core", layer: "interface", depth: "coursework" },
  { name: "Java", domain: "core", layer: "server", depth: "coursework" },
  { name: "Solidity", domain: "core", layer: "server", depth: "coursework" },
  { name: "Dask", domain: "core", layer: "server", depth: "coursework" },
  {
    name: "scikit-learn",
    domain: "data",
    layer: "server",
    depth: "coursework",
  },
  { name: "pandas", domain: "data", layer: "server", depth: "coursework" },
  { name: "Firebase", domain: "delivery", layer: "ops", depth: "coursework" },

  // Studied, never shipped. Rendered as a visible gap on the site and withheld
  // from the resume — a keyword there would read as a claim of experience.
  // Closing this is the current learning target, not a line to pad now.
  { name: "Go", domain: "core", layer: "server", depth: "gap" },
  { name: "Redis", domain: "data", layer: "server", depth: "gap" },
  { name: "AWS", domain: "delivery", layer: "ops", depth: "gap" },
  { name: "Kubernetes", domain: "delivery", layer: "ops", depth: "gap" },
];

/**
 * The domain cut, for the resume PDF. A one-page scan wants "does he have the
 * data layer" answered fast, and depth tiers on paper would read as hedging.
 *
 * Only `shipped` and `built` skills are listed: on a resume a bare keyword is
 * read as a claim of current experience, and the qualifier that makes a `gap`
 * or 2022-23 `coursework` entry honest only exists on the site. Coursework also
 * cost the page two wrapped lines it needs for content.
 */
const domainLabels: { domain: SkillDomain; label: string }[] = [
  { domain: "core", label: "Tech Stack" },
  { domain: "ai", label: "AI / Agents" },
  { domain: "data", label: "Data" },
  // Split out of "Tools": a reader scanning for deploy/CI signal was finding it
  // mixed in with a test runner, and reading it as absent.
  { domain: "delivery", label: "Cloud & Delivery" },
  { domain: "tools", label: "Testing" },
];

export const skillGroups: { label: string; items: readonly string[] }[] =
  domainLabels.map(({ domain, label }) => ({
    label,
    items: skillList
      .filter(
        (skill) =>
          skill.domain === domain &&
          (skill.depth === "shipped" || skill.depth === "built"),
      )
      .map((skill) => skill.name),
  }));

/**
 * The layer cut, for the website. Columns answer coverage in one glance — the
 * question a full-stack reader actually arrives with — and depth survives as a
 * per-item marker rather than as the grouping.
 *
 * This replaced the depth cut (`skillTiers`), which grouped 33 names into four
 * rows: correct, but it made the reader assemble "does he hold the server
 * layer" out of items scattered across three tiers.
 *
 * `proven` is ordered shipped-first so the strongest name in a column is the
 * first one read. `coursework` is split off rather than dropped — it belongs
 * under its column, but not in the scan path.
 *
 * Labels and proof lines are translated; look under `sections` for
 * `skills_layer_<layer>_label` and `skills_layer_<layer>_source`.
 */
type ProvenDepth = Extract<SkillDepth, "shipped" | "built">;

export const skillStack: {
  layer: SkillLayer;
  proven: readonly { name: string; depth: ProvenDepth }[];
  coursework: readonly string[];
}[] = (["interface", "server", "ai", "ops"] as const).map((layer) => {
  const inLayer = skillList.filter((skill) => skill.layer === layer);
  return {
    layer,
    proven: (["shipped", "built"] as const).flatMap((depth) =>
      inLayer
        .filter((skill) => skill.depth === depth)
        .map(({ name }) => ({ name, depth })),
    ),
    coursework: inLayer
      .filter((skill) => skill.depth === "coursework")
      .map(({ name }) => name),
  };
});

/** The one tier that stays a row of its own: a claim's absence, not a claim. */
export const skillGaps: readonly string[] = skillList
  .filter((skill) => skill.depth === "gap")
  .map(({ name }) => name);
