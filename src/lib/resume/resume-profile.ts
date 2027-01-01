import {
  educations,
  experiences,
  personalInfo,
  projects,
  skillGroups,
} from "@/constants";

/**
 * One resume per target role. A single document aimed between "AI product"
 * and "frontend" read as a weak fit for both, so each variant owns its title,
 * summary, project picks, skill order and the dtcpay bullets it leads with.
 * Every dtcpay bullet is a fact checked against the commit history or confirmed
 * by the owner; a variant only picks which facts lead, it never adds a claim of
 * its own. Keep out user counts, production volumes, vendor names and unlaunched products,
 * and say "helped design" for work a teammate committed.
 *
 * `ai-product` is the default served at /resume; `frontend` at /resume/frontend.
 */
export type ResumeVariant = "ai-product" | "frontend";

const featuredExperienceCompanies = [
  "dtcpay",
  "Simpletruss",
  "Beyondsoft (Tencent)",
] as const;

const selectByName = <T extends { company: string }>(
  items: T[],
  names: readonly string[],
) =>
  names.flatMap((name) => {
    const item = items.find(({ company }) => company === name);
    return item ? [item] : [];
  });

// Throws rather than skipping: these titles are matched by string, so a rename
// in data.ts would otherwise drop the project from the resume in silence.
const selectProjects = (titles: readonly string[]) =>
  titles.map((title) => {
    const project = projects.find((item) => item.title === title);
    if (!project) {
      throw new Error(
        `resumeProfile: no project titled "${title}" in constants/data.ts`,
      );
    }
    return project;
  });

// Same rule for skill-group labels: an unknown label would silently drop a row.
const orderSkillGroups = (labels: readonly string[]) =>
  labels.map((label) => {
    const group = skillGroups.find((item) => item.label === label);
    if (!group) {
      throw new Error(`resumeProfile: no skill group labelled "${label}"`);
    }
    return group;
  });

// Resume-length rewrites of the project claims. The agent projects are public
// repos with no users behind them, so neither says "production".
const projectDescriptions: Record<string, string> = {
  "Multi-Agent Stock Analysis":
    "Hybrid RAG (BM25 + local embeddings, RRF) over SEC 10-K/10-Q with a point-in-time cutoff: 93% hit@5 on 10 questions × 3 companies. Feeds four agents on the Claude Agent SDK, each with its own MCP server, and a debate stage. Backtested walk-forward: it has not beaten buy-and-hold after costs.",
  "Reconciliation Assistant":
    "Bank-to-ledger matching: code decides, a model only explains and cites line IDs. Decisions pass 15/15 self-written golden cases; Claude's explanations pass 12/15, so a fixed template stays the default.",
  // Frontend variant only. The old "95+ Lighthouse" figure had no recorded
  // source, so it is gone rather than restated.
  "Personal Website":
    "Next.js App Router site in three languages with an MDX blog, a Playwright + axe end-to-end suite, and a tool-calling assistant whose answer cards are filled from the site's data, not written by the model.",
};

// No migration claim: the Flutter → React Native one-codebase attempt was
// replaced by a native app (owner, 2026-11-21), so "unified mobile and web" is
// not true. The story lives in the interview story bank as a lesson instead.
const dtcpayContext = "Payments platform: consumer wallet and business portal.";

// Resume-only: the site lists the dashboards and the JSON-configured charts as
// two bullets; here they share one line to keep the page to three per past job.
const beyondsoftBullets = [
  "Shipped 15+ qiankun micro-frontend features (React, Umi, Ant Design), including config-driven charts.",
  "Cut re-renders on 100K-row tables with Web Worker parsing, infinite scroll and memoized charts.",
  "Delivered from Chinese-language specs with Tencent product and engineering teams across time zones.",
];

interface VariantConfig {
  title: string;
  summary: string;
  projectTitles: readonly string[];
  dtcpayBullets: readonly string[];
  skillGroupOrder: readonly string[];
  fileName: string;
}

const variants: Record<ResumeVariant, VariantConfig> = {
  "ai-product": {
    // The default resume tells the same story as the site: it reads the
    // canonical positioning from data.ts instead of keeping its own copy.
    title: personalInfo.title,
    summary: personalInfo.summary,
    projectTitles: ["Multi-Agent Stock Analysis", "Reconciliation Assistant"],
    dtcpayBullets: [
      "Built most of the front end for the compliance team's live KYT (transaction monitoring) case-review system: alert list, case screen, audit timeline and maker-checker approval.",
      "Delivered most of the React front end for cross-currency batch payments: five steps cut to three, idempotent retries, and a cent-exact split I helped design.",
      "Created the team's E2E test platform from scratch (Playwright, Maestro) with AI-assisted test authoring; it caught a duplicate top-up bug, and its report is now the QA default.",
      "Added row-locked, retrying prize delivery (Kotlin + Spring Boot) for a lucky draw run live at a fintech festival.",
      "Cut the median frontend CI build from about 7.5 to about 3 minutes: fewer builds, parallel steps, cache.",
      "Made agent-written code reviewable: in-repo ADRs and rules, plus checks that block a change until tests pass.",
    ],
    skillGroupOrder: [
      "AI / Agents",
      "Tech Stack",
      "Data",
      "Cloud & Delivery",
      "Testing",
    ],
    fileName: "KelvinYou-Resume.pdf",
  },
  frontend: {
    title: "Frontend Engineer · React / TypeScript · Fintech Payments",
    summary:
      "Frontend engineer on dtcpay's production payments platform. I built most of the front end for its case-review system and cross-currency batch payments, and the team's E2E test platform from scratch. Before that: a shared TypeScript component library and Apollo GraphQL layer at Simpletruss, and 100K-row analytics dashboards for Tencent's Level Infinite.",
    projectTitles: ["Personal Website", "Multi-Agent Stock Analysis"],
    dtcpayBullets: [
      "Delivered most of the front end for the compliance team's live KYT (transaction monitoring) case-review system, with actions gated by role and review phase.",
      "Built most of the front end for cross-currency batch payments: upload checks, row editing with autosave, FX display and approvals. Cut the flow from five steps to three.",
      "Created the team's E2E test platform from scratch (Playwright, Maestro) with AI-assisted test authoring; it caught a duplicate top-up bug, and its report is now the QA default.",
      "Cut the median frontend CI build from about 7.5 to about 3 minutes: fewer builds, parallel steps, cache.",
      "Added fail-closed name masking: names stay hidden unless the backend marks the recipient as a company.",
    ],
    skillGroupOrder: [
      "Tech Stack",
      "Data",
      "AI / Agents",
      "Cloud & Delivery",
      "Testing",
    ],
    fileName: "KelvinYou-Resume-Frontend.pdf",
  },
};

export const getResumeProfile = (variant: ResumeVariant) => {
  const config = variants[variant];
  return {
    personalInfo: { ...personalInfo, summary: config.summary },
    title: config.title,
    fileName: config.fileName,
    experiences: selectByName(experiences, featuredExperienceCompanies).map(
      (experience) => {
        if (experience.company === "dtcpay") {
          return {
            ...experience,
            description: dtcpayContext,
            responsibilities: [...config.dtcpayBullets],
          };
        }
        if (experience.company === "Beyondsoft (Tencent)") {
          return {
            ...experience,
            // Resume-only: the bracketed form reads as Tencent employment.
            company: "Beyondsoft · Client: Tencent",
            responsibilities: beyondsoftBullets,
          };
        }
        return experience;
      },
    ),
    projects: selectProjects(config.projectTitles).map((project) => ({
      ...project,
      description: projectDescriptions[project.title] ?? project.claim,
    })),
    educations: educations.slice(0, 1),
    skillGroups: orderSkillGroups(config.skillGroupOrder),
    spokenLanguages: ["English", "Mandarin Chinese", "Malay"],
  };
};
