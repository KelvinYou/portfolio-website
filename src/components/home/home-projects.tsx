import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProjectSummaryCard } from "@/components/projects/project-summary-card";
import { listedProjects, projects } from "@/constants";
import { Link } from "@/i18n/navigation";
import { Block } from "./block";

const featured = projects.filter((project) => project.featured);

const link =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function HomeProjects() {
  const t = useTranslations("sections");

  return (
    <Block id="projects" title={t("projects_title")}>
      <div className="@container">
        <ul className="grid gap-3 @2xl:grid-cols-2">
          {featured.map((project, i) => (
            <li key={project.id} className={i === 0 ? "@2xl:col-span-2" : ""}>
              <ProjectSummaryCard project={project} wide={i === 0} />
            </li>
          ))}
        </ul>
      </div>
      <Link href="/projects" className={`${link} mt-2`}>
        {t("projects_see_all", { count: listedProjects.length })}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Block>
  );
}
