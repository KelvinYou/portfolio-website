import type { ArchitectureDesign } from "@/types";

/**
 * Reference designs, in homepage order. The body of `/architecture/<slug>` is
 * MDX in `src/content/architecture/<slug>/`. Homepage card text, which is also
 * the page's title and lead, is translated (`architecture.designs.<slug>` in
 * the message files).
 */
export const architectureDesigns: ArchitectureDesign[] = [
  {
    slug: "llm-release-gate",
    title: "How to make LLM output reliable",
    description:
      "AI reads and makes claims. Code verifies and releases. People decide. A design with a release gate you can try.",
    updated: "2026-12-30",
  },
  {
    slug: "e2e-automation",
    title: "How to automate end-to-end testing",
    description:
      "AI writes the tests, scripts rerun them, a person checks the proof. A design with a failing case you can judge.",
    updated: "2026-12-30",
  },
];
