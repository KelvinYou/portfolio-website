import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { projects } from "@/constants";
import { Link } from "@/i18n/navigation";
import { Block } from "./block";
import { ReconFigure } from "./recon-figure";

const featured = projects.filter((project) => project.featured);

/**
 * Real captures, cropped to one readable moment. `wide` puts the capture under
 * the text at full width; narrow columns show its left half, the bull case.
 */
const SHOTS: Record<
  string,
  { src: string; width: number; height: number; wide?: boolean }
> = {
  "multi-agent-stock-analysis": {
    src: "/images/projects/stock-agents-debate-crop.jpg",
    width: 1544,
    height: 290,
    wide: true,
  },
  ptib: {
    src: "/images/projects/ptib-desktop-crop.jpg",
    width: 1144,
    height: 715,
  },
};

const link =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function HomeProjects() {
  const t = useTranslations("sections");
  const th = useTranslations("home");

  return (
    <Block id="projects" title={t("projects_title")}>
      <ul className="@container divide-y divide-border">
        {featured.map((project) => {
          const shot = SHOTS[project.id];
          const result = project.outcome?.[0];
          const { demo, repo } = project.links ?? {};
          return (
            <li key={project.id} className="py-8 first:pt-0">
              <article
                className={`grid gap-x-8 gap-y-4 ${shot?.wide ? "" : "@2xl:grid-cols-[minmax(0,1fr)_22rem]"}`}
              >
                <div className="min-w-0">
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
                    {[
                      { href: demo, label: th("demo") },
                      { href: repo, label: t("project_source") },
                    ].map(
                      ({ href, label }) =>
                        href && (
                          <a
                            key={href}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${label}: ${project.title}`}
                            className={link}
                          >
                            {label}
                            <ArrowUpRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        ),
                    )}
                  </p>
                </div>
                {shot && (
                  <Image
                    src={shot.src}
                    alt=""
                    width={shot.width}
                    height={shot.height}
                    sizes={
                      shot.wide
                        ? "(min-width: 1024px) 49rem, 200vw"
                        : "(min-width: 1280px) 22rem, 100vw"
                    }
                    className={`w-full self-start rounded-lg border border-border object-cover object-left ${shot.wide ? "aspect-[5/2] @2xl:aspect-[1544/290]" : "aspect-[8/5]"}`}
                  />
                )}
                {project.id === "recon-assistant" && <ReconFigure />}
              </article>
            </li>
          );
        })}
      </ul>
      <Link href="/projects" className={`${link} mt-2`}>
        {t("projects_see_all", { count: projects.length })}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Block>
  );
}
