import { useTranslations } from "next-intl";
import { ReadingBand } from "@/components/layout/reading-grid";
import { ProjectSummaryCard } from "@/components/projects/project-summary-card";
import type { Project, ProjectKind } from "@/types";

const GROUP_ORDER: ProjectKind[] = ["system", "product", "coursework"];

/** Every project, grouped by kind, newest first inside each group. */
export function ProjectsLedger({
  projects,
  postTitles,
}: {
  projects: Project[];
  postTitles: Record<string, string>;
}) {
  const t = useTranslations("sections");

  return GROUP_ORDER.map((kind) => {
    const items = projects
      .filter((project) => project.kind === kind)
      .sort((a, b) => b.year - a.year);
    if (items.length === 0) return null;
    return (
      <ReadingBand
        key={kind}
        label={
          <h2
            id={kind}
            className="scroll-mt-24 font-heading text-xl font-semibold tracking-tight"
          >
            {t(`projects_kind_${kind}`)}
          </h2>
        }
      >
        <div className="@container">
          <ul className="grid gap-3 @2xl:grid-cols-2">
            {items.map((project) => (
              <li key={project.id}>
                <ProjectSummaryCard project={project} postTitles={postTitles} />
              </li>
            ))}
          </ul>
        </div>
      </ReadingBand>
    );
  });
}
