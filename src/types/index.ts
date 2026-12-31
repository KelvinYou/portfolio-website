import { Icons } from "@/components/icons";

export type MascotPose = "work" | "point" | "think" | "wave" | "celebrate";

export interface InteractiveMascotProps {
  pose: MascotPose;
  poses: readonly MascotPose[];
  sizes: string;
  className?: string;
  eager?: boolean;
}

export interface HeroVisualProps {
  pose: MascotPose;
}
import type { GalleryItem } from "@/types/gallery";

export type { WritingRowProps } from "@/components/blog/writing-row";
export type {
  BlogClientProps,
  BlogIndexProps,
} from "@/app/[locale]/(main)/blog/blog-client";
export type {
  BlogFiltersProps,
  Topic,
} from "@/app/[locale]/(main)/blog/blog-filters";
export type { BlogPostClientProps } from "@/app/[locale]/(main)/blog/[slug]/client";
export type { TocProps } from "@/components/article/toc";

export interface ArticleCarouselProps {
  items: GalleryItem[];
  title?: string;
}

/** A separate page. */
export interface NavItem {
  name: string;
  href: string;
  /** Key under the `nav` message namespace. */
  labelKey: string;
  icon?: keyof typeof Icons;
}

/** A position inside the homepage document. */
export interface SectionItem {
  /** Matches the `id` on the rendered `<section>`. */
  id: string;
  /** Key under the `nav` message namespace. */
  labelKey: string;
}

/** A reference design with its own page at /architecture/<slug>. */
export interface ArchitectureDesign {
  slug: string;
  title: string;
  description: string;
  /** ISO date of the last content change. */
  updated: string;
}

export type GateActor = "ai" | "code" | "person";

export interface Experience {
  /** Stable slug. The chat's tool enums are built from it, so never rename one casually. */
  id: string;
  title: string;
  company: string;
  companyUrl?: string;
  location: string;
  type: string;
  startDate: string;
  endDate?: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  logo: string;
  projects?: WorkProject[];
  /** Photos on file for this role — team offsites, farewells. Rendered as an opt-in lightbox. */
  photos?: GalleryItem[];
}

/** Something delivered inside a role. Rendered nested in the experience cards. */
export interface WorkProject {
  title: string;
  description: string;
  demo?: string;
  github?: string;
  techStacks: string[];
}

/**
 * What kind of thing a project is. Drives the grouping on /projects — a shipped
 * product and a course assignment are not the same claim and shouldn't sit in
 * the same list.
 */
export type ProjectKind = "system" | "product" | "coursework";

/**
 * What a reader can actually do with the project right now. This replaced the
 * old `status` field ("In Progress" / "Focusing" / …), which answered a question
 * nobody asked and left 5 of 9 projects in one bucket.
 */
export type ProjectAccess =
  /** Has a demo or a repo. Requires at least one entry in `links`. */
  | "public"
  /** Deliberately closed, or the artifact is gone. Rendered as a visible gap. */
  | "private"
  /** Mid-flight; there is nothing to look at yet. */
  | "building";

/**
 * One measured result. `value` is typeset large in mono and aligns down a shared
 * column across the whole list, so keep it short — a number, a unit, a formula.
 */
export interface ProjectOutcome {
  value: string;
  label: string;
}

export interface ProjectLinks {
  repo?: string;
  demo?: string;
}

export type ProjectExample = { caption: string } & (
  | {
      /** Each row links a ledger amount to a bank amount. */
      kind: "match";
      sides: [ledger: string, bank: string];
      rows: {
        title: string;
        status: string;
        ledger: string;
        bank: string;
        /** Set when the two differ; breaks the link. */
        gap?: string;
      }[];
    }
  /** `share` is the bar length, 0 to 1. */
  | {
      kind: "bars";
      badge?: string;
      bars: { label: string; value: string; share: number }[];
    }
  | {
      kind: "flow";
      /** Sources that feed the first step. */
      inputs?: string[];
      steps: { icon: FlowIcon; title: string; note: string }[];
      exits?: string[];
    }
  | { kind: "pipeline"; output: string; steps: string[] }
  /** Two-token pool, each row's `left` is its share of the bar. */
  | {
      kind: "pool";
      tokens: [string, string];
      states: { label: string; amounts: [string, string]; left: number }[];
      result: string;
    }
);

export type FlowIcon = "record" | "agent" | "clock" | "check";

export interface Project {
  /** Kept for the resume and chat, left off /projects and the homepage. */
  unlisted?: boolean;
  /** `links.demo` is the production site, so it is not labelled a demo. */
  production?: boolean;
  /** Shown where there is no screenshot: real records from the project. */
  example?: ProjectExample;
  /** Stable slug. The chat's tool enums are built from it, so never rename one casually. */
  id: string;
  title: string;
  kind: ProjectKind;
  /** Lifted to the homepage. Exactly three: one lead and two supporting. */
  featured?: boolean;
  /** One line on the hard part — not a summary of what the thing is. */
  claim: string;
  /**
   * The homepage teaser's sentence: the claim cut to one line (15 words or
   * fewer) so a featured row reads at a glance beside its numbers. /projects
   * keeps the full claim. Falls back to `claim` when absent.
   */
  pitch?: string;
  /**
   * Measured results, at most two. Leaving this off is a real choice: the row
   * renders an explicit "no measured result" mark rather than hiding the gap.
   */
  outcome?: ProjectOutcome[];
  links?: ProjectLinks;
  access: ProjectAccess;
  year: number;
  techStacks: string[];
  blogSlugs?: string[];
}

/**
 * What area a skill belongs to. This is the axis the resume PDF groups by,
 * because a one-page scan wants "does he have the data layer" answered fast.
 */
export type SkillDomain = "core" | "ai" | "data" | "delivery" | "tools";

/**
 * How far a skill has actually gone. This is the axis the website groups by —
 * a reader already knows PostgreSQL is a database, and can't tell from a flat
 * list whether it ever carried a paying customer.
 *
 * The same honesty rule as `ProjectAccess`: the weak tiers are rendered, not
 * hidden, because that is what makes the top tier believable.
 */
export type SkillDepth =
  /** Ran in production with real users — a job, or a product people pay for. */
  | "shipped"
  /** Runs in something of mine with a public repo, but no paying users. */
  | "built"
  /** University capstone or assignment. No production hours. */
  | "coursework"
  /** Studied, never shipped. Rendered as a visible gap; kept off the resume. */
  | "gap";

/**
 * Which layer of a full-stack product the skill sits in. This is the axis the
 * website's grid columns use, because the first question an "AI-native full
 * stack" reader has is coverage — does he hold all three layers — and depth is
 * only the second. `domain` stays the resume's axis; the two are deliberately
 * different cuts of the same list.
 */
export type SkillLayer =
  /** What the user touches: UI frameworks, client data layer. */
  | "interface"
  /** What holds the data: server languages, databases, analysis libraries. */
  | "server"
  /** Models, agents, and the plumbing around them. */
  | "ai"
  /** Getting it out and keeping it out: deploy, CI, containers, tests. */
  | "ops";

export interface Skill {
  name: string;
  domain: SkillDomain;
  layer: SkillLayer;
  depth: SkillDepth;
}

/**
 * A credential, in the register a transcript uses. The old shape was a bag of
 * strings — a 200-word `description` that pasted the whole syllabus, and an
 * `achievements` array whose first entry restated the CGPA that was already
 * sitting unrendered in the `cgpa` field.
 *
 * `cgpa` is kept as a string on purpose: it carries the transcript's own
 * precision (`3.7439`, not `3.74`), and rounding it in the type would throw
 * away the detail that makes it read as transcribed rather than claimed.
 */
export interface Education {
  degree: string;
  /** Mono eyebrow, e.g. `Bachelor (Hons)`. The credential's level, not its subject. */
  level: string;
  institution: string;
  institutionUrl?: string;
  location: string;
  startDate: string;
  endDate: string;
  /** One line on what was actually studied. Not a syllabus. */
  focus: string;
  cgpa: string;
  /**
   * The one distinction worth setting beside the CGPA, e.g. `Dean's List`.
   * Leaving it off renders nothing — the same honest-blank rule the projects
   * ledger uses, and what keeps the entry that has one credible.
   */
  honor?: { label: string; detail: string };
  /** Claims about the work. The CGPA never appears here — it has its own column. */
  achievements: string[];
  coursework: { core: string[]; electives?: string[] };
  logo?: string;
  techStacks: string[];
  /** Photos on file for this credential — campus, graduation. Rendered as an opt-in lightbox. */
  photos?: GalleryItem[];
}
