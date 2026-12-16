"use client";

import { useTranslations } from "next-intl";
import { GROUP_ORDER } from "./projects-ledger";
import { projects } from "@/constants/data";

export function ProjectsPageHeader() {
  const t = useTranslations("sections");

  // Counted from the array, never spelled out in copy: hardcoded counts went
  // stale the first time a project was removed.
  const years = projects.map((project) => project.year);
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--glass-border)] pb-5">
      <div>
        <p className="mb-3 text-sm tabular-nums text-muted-foreground">
          {Math.min(...years)}–{Math.max(...years)}
        </p>
        <h2 className="font-heading text-[clamp(2.4rem,10vw,3.75rem)] font-semibold leading-none tracking-[-0.06em] md:text-7xl">
          {t("projects_archive")}
          <sup className="ml-3 align-top text-xl tracking-normal text-primary-ink">
            {projects.length}
          </sup>
        </h2>
      </div>
      <nav
        aria-label={t("projects_archive")}
        className="flex flex-wrap gap-x-5 text-sm font-medium"
      >
        {GROUP_ORDER.map(
          (kind) =>
            projects.some((p) => p.kind === kind) && (
              <a
                key={kind}
                href={`#${kind}`}
                className="py-3 underline-offset-8 hover:underline"
              >
                {t(`projects_kind_${kind}`)}
              </a>
            ),
        )}
      </nav>
    </header>
  );
}
