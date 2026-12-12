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

const GROUP_ORDER: ProjectKind[] = ["system", "product", "coursework"];

/** The group's note, split so the scroll can light it a word at a time. */
function LitNote({ text }: { text: string }) {
  return (
    <h2
      data-lit=""
      aria-label={text}
      className="mt-6 max-w-[24ch] font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-foreground md:text-5xl"
    >
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`} data-lit-word="" aria-hidden="true">
          {word}{" "}
        </span>
      ))}
    </h2>
  );
}

function GroupHeader({
  index,
  label,
  count,
  note,
}: {
  index: string;
  label: string;
  count: number;
  note: string;
}) {
  return (
    <header className="relative mb-14 md:mb-20">
      {/* Hollow group numeral drifting behind the note (Atmosphere parallax). */}
      <p
        aria-hidden="true"
        data-parallax="0.25"
        className="cine-outline pointer-events-none absolute -top-16 right-0 select-none font-heading text-[10rem] font-bold leading-none tracking-[-0.08em] md:-top-24 md:text-[16rem]"
      >
        {index}
      </p>
      <p className="cine-eyebrow relative">
        <span className="text-primary-ink">{index}</span>
        <span>
          {label} <span className="tabular-nums">({count})</span>
        </span>
      </p>
      <LitNote text={note} />
    </header>
  );
}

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

  const copy: Record<ProjectKind, { label: string; note: string }> = {
    system: {
      label: t("projects_kind_system"),
      note: t("projects_group_system_note"),
    },
    product: {
      label: t("projects_kind_product"),
      note: t("projects_group_product_note"),
    },
    coursework: {
      label: t("projects_kind_coursework"),
      note: t("projects_group_coursework_note"),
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
        <div key={kind} className={cn(groupIndex > 0 && "mt-32 md:mt-48")}>
          <GroupHeader
            index={pad(groupIndex + 1)}
            label={copy[kind].label}
            count={items.length}
            note={copy[kind].note}
          />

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
            <div className="space-y-28 md:space-y-40">
              {items.map((project, i) => (
                <ProjectFeature
                  key={project.id}
                  project={project}
                  number={pad(offset + i + 1)}
                  eyebrow={copy[kind].label}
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
