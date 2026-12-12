"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { WroteAbout } from "@/components/blog/wrote-about";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { Project, ProjectOutcome } from "@/types";

/**
 * A project rendered as a ledger row: claim on the left, measured evidence on
 * the right, in a column that aligns down the whole list. Rows with nothing to
 * show say so — the gap is the point, not a thing to fill with a placeholder.
 */

const accessLabel: Record<Project["access"], string> = {
  public: "",
  private: "no public artifact",
  building: "building — nothing to show yet",
};

export function Evidence({
  outcome,
  size,
}: {
  outcome?: ProjectOutcome[];
  size: "lead" | "row";
}) {
  if (!outcome?.length) {
    return <p className="text-xs text-subtle">No measured result</p>;
  }

  return (
    <dl className={cn("space-y-4", size === "lead" && "space-y-5")}>
      {outcome.map((item) => (
        <div key={item.label}>
          <dt
            className={cn(
              "font-mono font-semibold tabular-nums leading-none tracking-tight text-foreground",
              size === "lead" ? "text-4xl md:text-5xl" : "text-2xl md:text-3xl",
            )}
          >
            {item.value}
          </dt>
          <dd
            className={cn(
              "mt-2 leading-snug text-muted-foreground",
              size === "lead" ? "text-sm" : "text-xs",
            )}
          >
            {item.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The two artifacts a project can expose. Label and mark are paired here
 * because the pairing is the point: both links used to carry the same
 * `ArrowUpRight`, so the glyph slot said nothing — it was decoration next to
 * the word doing all the work.
 *
 * The GitHub mark names its destination, which "SOURCE" cannot, so it leads.
 * The arrow means "this leaves the site", which is a footnote on the label
 * rather than a destination, so it trails. Both keep their word: there is no
 * conventional glyph for "live demo", and dropping the labels would also leave
 * the `no public artifact` rows with nothing to be parallel to.
 */
const ARTIFACTS = {
  repo: { label: "Source" },
  demo: { label: "Demo" },
} as const;

export function ArtifactLink({
  href,
  title,
  kind,
}: {
  href: string;
  title: string;
  kind: keyof typeof ARTIFACTS;
}) {
  const { label } = ARTIFACTS[kind];

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} — ${title} (opens in a new tab)`}
      // Hover moves the rule to the accent and leaves the text alone: colouring
      // the label itself with the raw `--primary` measured 1.33:1 against the
      // light background, which is what `--primary-ink` now exists to fix.
      // 16px of text + 14px padding either side = a 44px hit box, and the
      // matching negative margin keeps the row height exactly where it was.
      // The mobile 44px rule in globals.css covers `button` and
      // `[role="button"]` but not a plain anchor, so these were 16px targets.
      className="group -my-3.5 inline-flex items-center gap-1.5 py-3.5 text-[13px] font-medium text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      {kind === "repo" && (
        // The octocat carries interior detail that turns to mud below ~14px;
        // the arrow is two strokes and holds at 12.
        <Icons.gitHub className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}

      {/* The rule underlines the word only. On the `inline-flex` anchor it also
          ran under the glyph, which put a brand mark on a baseline rule. */}
      <span className="underline decoration-border underline-offset-4 transition-colors group-hover:decoration-primary-ink">
        {label}
      </span>

      {kind === "demo" && (
        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
    </a>
  );
}

export function Artifact({ project }: { project: Project }) {
  const { links, access, title } = project;

  if (access === "public" && (links?.demo || links?.repo)) {
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {links.demo && (
          <ArtifactLink href={links.demo} title={title} kind="demo" />
        )}
        {links.repo && (
          <ArtifactLink href={links.repo} title={title} kind="repo" />
        )}
      </div>
    );
  }

  return (
    <p className="text-xs text-subtle">
      {accessLabel[access] || accessLabel.private}
    </p>
  );
}

function TechList({ techStacks }: { techStacks: string[] }) {
  return (
    <p className="text-xs leading-relaxed text-subtle">
      {techStacks.join(", ")}
    </p>
  );
}

export const ProjectRow = React.memo(function ProjectRow({
  project,
  postTitles,
  teaser = false,
}: {
  project: Project;
  postTitles?: Record<string, string>;
  /** Homepage form: the one-line `pitch` instead of the full claim, and no
   *  stack line (Skills owns that list). /projects renders the full row. */
  teaser?: boolean;
}) {
  return (
    <article className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-9 md:grid-cols-[3.5rem_minmax(0,1fr)_14rem] md:py-11">
      <p className="font-mono text-sm tabular-nums text-subtle">
        {project.year}
      </p>

      <div className="min-w-0">
        <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          {project.title}
        </h3>
        {/* The claim is the row's sentence — the hard part, at reading size —
            so it is set in the foreground, not as a grey caption. */}
        {teaser ? (
          <p className="mt-3 max-w-[48ch] text-lg leading-snug text-foreground/90 md:text-xl">
            {project.pitch ?? project.claim}
          </p>
        ) : (
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-foreground/85 md:text-base">
            {project.claim}
          </p>
        )}
        {!teaser && (
          <div className="mt-4">
            <TechList techStacks={project.techStacks} />
          </div>
        )}

        {/* Only the /projects ledger passes `postTitles`, and passing it is what
            turns the write-up links on. The homepage carries three projects as a
            teaser into this page; a second link target there would compete with
            the one path it exists to send the reader down. */}
        {postTitles && project.blogSlugs && project.blogSlugs.length > 0 && (
          <WroteAbout slugs={project.blogSlugs} titles={postTitles} />
        )}
      </div>

      <div className="space-y-5">
        <Evidence outcome={project.outcome} size="row" />
        <Artifact project={project} />
      </div>
    </article>
  );
});

/**
 * The single featured project. Same information as a row, weighted heavier —
 * on a page where everything looked equally important, one thing has to lead.
 */
export const ProjectLead = React.memo(function ProjectLead({
  project,
  eyebrow,
  teaser = false,
}: {
  project: Project;
  eyebrow: string;
  teaser?: boolean;
}) {
  return (
    <article className="grid grid-cols-1 gap-x-12 gap-y-8 border-t-2 border-foreground pt-8 md:grid-cols-[minmax(0,1fr)_18rem] md:pt-10">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">
          {eyebrow},{" "}
          <span className="font-mono tabular-nums">{project.year}</span>
        </p>

        <h3 className="mt-4 font-heading text-3xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-4xl">
          {project.title}
        </h3>
        {teaser ? (
          <p className="mt-5 max-w-[40ch] text-xl leading-snug text-foreground/90 md:text-2xl">
            {project.pitch ?? project.claim}
          </p>
        ) : (
          <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-foreground/85 md:text-lg">
            {project.claim}
          </p>
        )}
        {!teaser && (
          <div className="mt-6">
            <TechList techStacks={project.techStacks} />
          </div>
        )}
      </div>

      <div className="space-y-8">
        <Evidence outcome={project.outcome} size="lead" />
        <Artifact project={project} />
      </div>
    </article>
  );
});
