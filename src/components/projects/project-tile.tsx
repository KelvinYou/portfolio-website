"use client";

import { WroteAbout } from "@/components/blog/wrote-about";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { Artifact } from "@/components/project-row";
import type { Project } from "@/types";

/**
 * A coursework project as one lit tile in a bento grid. Smaller stakes than a
 * feature, so the headline number leads and the claim sits under it.
 */
export function ProjectTile({
  project,
  number,
  postTitles,
}: {
  project: Project;
  number: string;
  postTitles?: Record<string, string>;
}) {
  const lead = project.outcome?.[0];

  return (
    <article
      data-tile=""
      onPointerMove={moveSpotlight}
      className="cine-glass cine-spotlight group flex flex-col p-7 md:p-8"
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-subtle">
        <span>
          <span className="text-primary-ink">{number}</span> · {project.year}
        </span>
        <div className="font-sans normal-case tracking-normal">
          <Artifact project={project} />
        </div>
      </div>

      <div className="mt-8 min-h-[5.5rem]">
        {lead ? (
          <>
            <p className="font-mono text-5xl font-semibold leading-none tracking-[-0.05em] tabular-nums md:text-6xl">
              <span data-count="" className="cine-accent-text">
                {lead.value}
              </span>
            </p>
            <p className="mt-3 text-xs leading-snug text-muted-foreground">
              {lead.label}
            </p>
          </>
        ) : (
          <p className="pt-6 text-xs text-subtle">No measured result</p>
        )}
      </div>

      <h3 className="mt-8 font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground">
        {project.title}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80">
        {project.claim}
      </p>
      <p className="mt-6 text-xs leading-relaxed text-subtle">
        {project.techStacks.join(", ")}
      </p>

      {postTitles && project.blogSlugs && project.blogSlugs.length > 0 && (
        <WroteAbout slugs={project.blogSlugs} titles={postTitles} />
      )}
    </article>
  );
}
