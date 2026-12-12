"use client";

import { useTranslations } from "next-intl";
import { CinematicPageHeader } from "@/components/cinematic/page-header";
import { projects } from "@/constants/data";

export function ProjectsPageHeader() {
  const t = useTranslations("sections");

  // Counted from the array, never spelled out in copy: hardcoded counts went
  // stale the first time a project was removed.
  const years = projects.map((project) => project.year);
  const shipped = projects.filter((project) => project.outcome?.length).length;

  return (
    <CinematicPageHeader
      eyebrow={t("projects_page_eyebrow")}
      title={t("projects_page_title")}
      watermark="Work"
      stats={[
        [String(projects.length).padStart(2, "0"), t("projects_stat_total")],
        [String(shipped).padStart(2, "0"), t("projects_stat_measured")],
        [
          `${Math.min(...years)}–${String(Math.max(...years)).slice(2)}`,
          t("projects_stat_span"),
        ],
      ]}
    >
      <p>{t("projects_page_intro", { count: projects.length })}</p>
      <p className="mt-5 border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
        {t("projects_page_legend")}
      </p>
    </CinematicPageHeader>
  );
}
