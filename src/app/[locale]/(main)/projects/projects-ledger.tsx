import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { WroteAbout } from "@/components/blog/wrote-about";
import { DEVICE_COVERS } from "@/components/cinematic/device-cover";
import { ReadingBand } from "@/components/layout/reading-grid";
import { CapturePreview } from "@/components/projects/capture-preview";
import type { Project, ProjectKind } from "@/types";

const GROUP_ORDER: ProjectKind[] = ["system", "product", "coursework"];

const link =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function ProjectEntry({
  project,
  postTitles,
}: {
  project: Project;
  postTitles: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const th = useTranslations("home");
  // Real captures only: a project without a UI shows text, never placeholder art.
  const capture = DEVICE_COVERS[project.id];
  const { demo, repo } = project.links ?? {};

  return (
    <article
      id={project.id}
      className="grid scroll-mt-20 gap-x-12 gap-y-5 py-10 first:pt-0 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="min-w-0 max-w-[44rem]">
        <p className="text-sm tabular-nums text-muted-foreground">
          {project.year}
        </p>
        <h3 className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground">
          {project.title}
        </h3>
        <p className="mt-2 leading-relaxed text-foreground/90">
          {project.claim}
        </p>
        {project.outcome && (
          <ul className="mt-4 space-y-1 text-sm leading-relaxed text-muted-foreground">
            {project.outcome.map((item) => (
              <li key={item.label}>
                <strong className="font-semibold tabular-nums text-primary-ink">
                  {item.value}
                </strong>{" "}
                {item.label}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {project.techStacks.join(" · ")}
        </p>
        {(demo || repo) && (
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
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ),
            )}
          </p>
        )}
        {project.blogSlugs && (
          <WroteAbout slugs={project.blogSlugs} titles={postTitles} />
        )}
      </div>
      {capture && (
        <div className="relative aspect-[8/5] w-full self-start overflow-hidden rounded-xl border border-border bg-card lg:mt-7">
          <CapturePreview source={capture} project={project} poster />
        </div>
      )}
    </article>
  );
}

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
        <div className="divide-y divide-border">
          {items.map((project) => (
            <ProjectEntry
              key={project.id}
              project={project}
              postTitles={postTitles}
            />
          ))}
        </div>
      </ReadingBand>
    );
  });
}
