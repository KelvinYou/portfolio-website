"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { ProjectFeature } from "@/components/projects/project-feature";
import { ProjectTile } from "@/components/projects/project-tile";
import { useProjectsMotion } from "@/components/projects/use-projects-motion";
import { cn } from "@/lib/utils";
import type { Project, ProjectKind } from "@/types";

/**
 * The full archive, grouped by kind. There is no search or sort on purpose:
 * eight projects fit on one page, and the grouping answers the question a
 * filter panel would stand in for — what kind of thing is this, and can I look
 * at it. Systems and products are exhibits (art + claim, sides alternating);
 * coursework is a bento grid of lit tiles, smaller stakes at a smaller size.
 */

export const GROUP_ORDER: ProjectKind[] = ["system", "product", "coursework"];

export function ProjectsLedger({
  projects,
  postTitles,
}: {
  projects: Project[];
  postTitles?: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const rootRef = useRef<HTMLDivElement>(null);
  useProjectsMotion(rootRef);

  const copy: Record<ProjectKind, { label: string }> = {
    system: {
      label: t("projects_kind_system"),
    },
    product: {
      label: t("projects_kind_product"),
    },
    coursework: {
      label: t("projects_kind_coursework"),
    },
  };

  // Numbered across the whole archive, so "05" means the same thing anywhere.
  const groups = GROUP_ORDER.map((kind) => ({
    kind,
    items: projects
      .filter((project) => project.kind === kind)
      .sort((a, b) => b.year - a.year),
  }))
    .filter((group) => group.items.length > 0)
    .map((group, i, all) => ({
      ...group,
      offset: all.slice(0, i).reduce((n, g) => n + g.items.length, 0),
    }));

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div ref={rootRef}>
      {groups.map(({ kind, items, offset }, groupIndex) => (
        // A `div`, not a `section`: globals.css carries a bare `section`
        // padding rule outside any cascade layer that utilities can't undo.
        <div key={kind} className={cn(groupIndex > 0 && "mt-20 md:mt-28")}>
          <h2
            id={kind}
            className="mb-6 scroll-mt-28 font-heading text-2xl font-semibold tracking-tight"
          >
            {copy[kind].label}
            <span className="ml-3 text-sm font-normal text-muted-foreground">
              ({items.length})
            </span>
          </h2>

          {kind === "coursework" ? (
            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
              {items.map((project, i) => (
                <ProjectTile
                  key={project.id}
                  project={project}
                  number={pad(offset + i + 1)}
                  postTitles={postTitles}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-16 md:space-y-24">
              {items.map((project, i) => (
                <ProjectFeature
                  key={project.id}
                  project={project}
                  flip={i % 2 === 1}
                  postTitles={postTitles}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
