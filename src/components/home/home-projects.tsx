import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { projects } from "@/constants";
import { Link } from "@/i18n/navigation";
import { Block } from "./block";

const featured = projects.filter((project) => project.featured);

/** Real captures only; a project without a UI shows none. */
const SHOTS: Record<string, string> = {
  "multi-agent-stock-analysis": "/images/projects/stock-agents-demo-poster.jpg",
  ptib: "/images/projects/ptib-desktop.jpg",
};

const link =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function HomeProjects() {
  const t = useTranslations("sections");
  const th = useTranslations("home");

  return (
    <Block id="projects" title={t("projects_title")}>
      <ul className="space-y-10">
        {featured.map((project) => {
          const shot = SHOTS[project.id];
          const result = project.outcome?.[0];
          return (
            <li key={project.id}>
              <article>
                {shot && (
                  <Image
                    src={shot}
                    alt={project.title}
                    width={1280}
                    height={720}
                    sizes="(min-width: 1024px) 44rem, 100vw"
                    className="mb-4 aspect-video w-full rounded-xl border border-border object-cover object-top"
                  />
                )}
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {project.title}
                </h3>
                <p className="mt-1 leading-relaxed text-foreground/90">
                  {project.pitch ?? project.claim}
                </p>
                {result && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    <strong className="font-semibold tabular-nums text-primary-ink">
                      {result.value}
                    </strong>{" "}
                    {result.label}
                  </p>
                )}
                <p className="mt-2 text-sm text-muted-foreground">
                  {project.techStacks.slice(0, 5).join(" · ")}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-5">
                  {project.links?.demo && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={link}
                    >
                      {th("demo")}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.links?.repo && (
                    <a
                      href={project.links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={link}
                    >
                      {t("project_source")}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
      <Link href="/projects" className={`${link} mt-6`}>
        {t("projects_see_all", { count: projects.length })}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Block>
  );
}
