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
 * by the owner (the CI build time, no total mismatch, the cent-exact split and
 * the lucky draw's live numbers); a variant only picks which facts lead, it
 * never adds a claim of its own.
 *
 * `ai-product` is the default served at /resume; `frontend` at /resume/frontend.
 */
export type ResumeVariant = "ai-product" | "frontend";

const featuredExperienceCompanies = [
  "DTCPay (FinTech)",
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
    "Hybrid RAG (BM25 + local embeddings, RRF) over SEC 10-K/10-Q with a point-in-time cutoff: 93% hit@5 on a 30-query eval. Feeds a four-desk multi-agent pipeline on the Claude Agent SDK with per-desk MCP tool servers, an adversarial debate stage, and walk-forward backtests against buy-and-hold, which it has not beaten after costs.",
  "Personal-OS":
    "Personal agent system with 12 Claude Code skills. Each session becomes an eval record with scripted signals; the judgement fields stay empty until a human or a separate audit agent fills them, so no model grades itself.",
  // Frontend variant only. The old "95+ Lighthouse" figure had no recorded
  // source, so it is gone rather than restated.
  "Personal Website":
    "Next.js App Router site in three languages with an MDX blog, a Playwright + axe end-to-end suite, and a tool-calling assistant whose answer cards are filled from the site's data, not written by the model.",
};

// No migration claim: the Flutter → React Native one-codebase attempt was
// replaced by a native app (owner, 2026-11-21), so "unified mobile and web" is
// not true. The story lives in the interview story bank as a lesson instead.
const dtcpayContext = "Payments platform: consumer wallet and business portal.";

interface VariantConfig {
  title: string;
  summary: string;
  projectTitles: readonly string[];
  dtcpayBullets: readonly string[];
  // Appended to the real dtcpay title. Only the full-stack-leaning variant
  // uses it; the frontend variant keeps the plain title it is aiming at.
  dtcpayTitleSuffix: string;
  skillGroupOrder: readonly string[];
  fileName: string;
}

const variants: Record<ResumeVariant, VariantConfig> = {
  "ai-product": {
    // The default resume tells the same story as the site: it reads the
    // canonical positioning from data.ts instead of keeping its own copy.
    title: personalInfo.title,
    summary: personalInfo.summary,
    projectTitles: ["Multi-Agent Stock Analysis", "Personal-OS"],
    dtcpayBullets: [
      "Built the team's E2E acceptance suite (Playwright, Maestro) for deployed apps; it caught duplicate-submit bugs and became the default QA report.",
      "Built booth credentials and a row-locked, retrying prize-delivery queue (Kotlin + Spring Boot) for a festival lucky draw: 3 days live, ~1,400 scans, 628 prize bundles.",
      "Built most of the bulk-payment flow in React, plus Kotlin cent-exact cross-currency splits; no batch total mismatch since release. Submits reuse an idempotency key only when no response came back, so timeout retries are safe.",
      "Built the compliance team's KYT/AML alert and case screens: maker-checker decisions gated by role and review phase, with a notes-and-files timeline.",
      "Built fail-closed PII masking across 7 payment surfaces: names stay masked unless the backend marks them corporate.",
      "Made agent-written code reviewable: in-repo ADRs and rules Claude Code loads every session, plus checks that block a change until tests pass.",
    ],
    dtcpayTitleSuffix: " (Full-stack scope)",
    skillGroupOrder: [
      "AI / Agents",
      "Tech Stack",
      "Data",
      "Cloud & Delivery",
      "Tools",
    ],
    fileName: "KelvinYou-Resume.pdf",
  },
  frontend: {
    title: "Frontend Engineer · React / React Native · Fintech Payments",
    summary:
      "Frontend engineer on dtcpay's production payments platform (20,000+ users). I built most of the bulk-payment front end, fail-closed PII masking across 7 payment surfaces, and the team's E2E acceptance suite. Before that: a shared TypeScript component library and Apollo GraphQL layer at Simpletruss, and 100K-row analytics dashboards for Tencent's Level Infinite.",
    projectTitles: ["Personal Website", "Multi-Agent Stock Analysis"],
    dtcpayBullets: [
      "Owned the bulk-payment front end: maker/checker approvals, and a refactor that merged duplicated phase components (net 327 fewer lines); no batch total mismatch since release.",
      "Cut the median frontend CI build from about 7.5 to about 3 minutes by dropping unneeded builds, parallelising steps and adding a verified build cache.",
      "Hardened a festival lucky-draw booth screen (React 19) for weak venue Wi-Fi: scan deadline, timed-out result recovery, cached media; ~1,400 live scans.",
      "Built the team's E2E acceptance suite (Playwright, Maestro) for deployed apps; it caught duplicate-submit bugs and became the default QA report.",
      "Built fail-closed PII masking across 7 payment surfaces: names stay masked unless the backend marks them corporate.",
      "Built the AML (KYT) review UI; shipped Binance Pay, eKYC, eSIM and P2P flows; migrated to Chakra UI v3 and React 19.",
    ],
    dtcpayTitleSuffix: "",
    skillGroupOrder: [
      "Tech Stack",
      "Data",
      "AI / Agents",
      "Cloud & Delivery",
      "Tools",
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
      (experience) =>
        experience.company === "DTCPay (FinTech)"
          ? {
              ...experience,
              title: `${experience.title}${config.dtcpayTitleSuffix}`,
              description: dtcpayContext,
              responsibilities: [...config.dtcpayBullets],
            }
          : experience,
    ),
    projects: selectProjects(config.projectTitles).map((project) => ({
      ...project,
      description: projectDescriptions[project.title] ?? project.claim,
    })),
    educations: educations.slice(0, 1),
    skillGroups: orderSkillGroups(config.skillGroupOrder),
  };
};
