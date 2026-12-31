import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { WroteAbout } from "@/components/blog/wrote-about";
import { DEVICE_COVERS } from "@/components/cinematic/device-cover";
import { CapturePreview } from "@/components/projects/capture-preview";
import { ExampleFigure } from "@/components/projects/example-figure";
import type { Project } from "@/types";

const link =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The one card for a project, on the homepage and on /projects. Passing
 * `postTitles` adds the /projects extras: an anchor and the full record.
 */
export function ProjectSummaryCard({
  project,
  postTitles,
  wide = false,
}: {
  project: Project;
  postTitles?: Record<string, string>;
  wide?: boolean;
}) {
  const t = useTranslations("sections");
  const th = useTranslations("home");
  // Real captures only: a project without a UI shows text, never placeholder art.
  const capture = DEVICE_COVERS[project.id];
  const { demo, repo } = project.links ?? {};
  const result = project.outcome?.[0];
  const full = postTitles !== undefined;

  return (
    <article
      id={full ? project.id : undefined}
      className={`flex h-full scroll-mt-20 flex-col overflow-hidden rounded-lg border border-border bg-card`}
    >
      {/* Every card opens with its proof in the same slot: a capture or a figure. */}
      <div
        className={`relative flex w-full flex-col border-b border-border bg-muted/40 ${wide ? "aspect-[16/10] @2xl:aspect-[2/1]" : "aspect-[8/5]"}`}
      >
        {capture ? (
          <div className="absolute inset-0 overflow-hidden">
            <CapturePreview source={capture} project={project} poster />
          </div>
        ) : (
          project.example && <ExampleFigure {...project.example} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs tabular-nums text-muted-foreground">
          {project.year}
        </p>
        <h3 className="mt-1 font-heading text-lg font-semibold text-foreground">
          {project.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-foreground/90">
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
        <p className="mt-2 text-xs text-muted-foreground">
          {project.techStacks.slice(0, 5).join(" · ")}
        </p>
        <p className="mt-auto flex flex-wrap gap-x-5 pt-2">
          {[
            {
              href: demo,
              label: th(project.production ? "live_site" : "demo"),
            },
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
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ),
          )}
        </p>
        {full && (project.pitch || project.outcome || project.blogSlugs) && (
          <details>
            <summary className={`${link} cursor-pointer list-none`}>
              {t("project_details")}
            </summary>
            {project.pitch && (
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {project.claim}
              </p>
            )}
            {project.outcome && project.outcome.length > 1 && (
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {project.outcome.slice(1).map((item) => (
                  <li key={item.label}>
                    <strong className="font-semibold tabular-nums text-primary-ink">
                      {item.value}
                    </strong>{" "}
                    {item.label}
                  </li>
                ))}
              </ul>
            )}
            {project.techStacks.length > 5 && (
              <p className="mt-3 text-xs text-muted-foreground">
                {project.techStacks.slice(5).join(" · ")}
              </p>
            )}
            {project.blogSlugs && (
              <WroteAbout slugs={project.blogSlugs} titles={postTitles} />
            )}
          </details>
        )}
      </div>
    </article>
  );
}
