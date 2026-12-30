import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { WroteAbout } from "@/components/blog/wrote-about";
import { educations, experiences } from "@/constants";
import type { Experience } from "@/types";
import { Block } from "./block";

const year = (date: string) => date.slice(0, 4);

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** "Title · Company", with the logo and the company linked to its own site. */
function RoleHeading({ exp, large }: { exp: Experience; large?: boolean }) {
  return (
    <h3
      className={`flex items-start gap-3 font-semibold text-foreground ${large ? "font-heading text-lg" : ""}`}
    >
      {exp.logo && (
        <Image
          src={exp.logo}
          alt=""
          width={24}
          height={24}
          className="mt-0.5 size-6 shrink-0 rounded-md border border-border bg-white object-contain"
        />
      )}
      <span>
        {exp.title} ·{" "}
        {exp.companyUrl ? (
          <a
            href={exp.companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline decoration-border underline-offset-4 hover:text-primary-ink hover:decoration-primary-ink ${focusRing}`}
          >
            {exp.company}
            <ArrowUpRight
              className="ml-0.5 inline size-3.5"
              aria-hidden="true"
            />
          </a>
        ) : (
          exp.company
        )}
      </span>
    </h3>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-foreground/90 marker:text-subtle">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** What the headline leaves out: the rest of the work, products and write-ups. */
function RoleDetails({
  exp,
  shown,
  postTitles,
}: {
  exp: Experience;
  /** Bullets and stack already on screen, not repeated inside. */
  shown?: number;
  postTitles: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const rest = exp.responsibilities.slice(shown ?? 0);

  return (
    <details className="group/role mt-2">
      <summary
        className={`inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink ${focusRing}`}
      >
        <span className="group-open/role:hidden">
          {t("experience_details")}
        </span>
        <span className="hidden group-open/role:inline">
          {t("experience_details_hide")}
        </span>
      </summary>
      {rest.length > 0 && <Bullets items={rest} />}
      {!shown && (
        <p className="mt-3 text-sm text-muted-foreground">
          {exp.skills.join(" · ")}
        </p>
      )}
      {exp.projects?.map((project) => (
        <p key={project.title} className="mt-4 text-sm text-muted-foreground">
          {project.demo ? (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink ${focusRing}`}
            >
              {project.title}
              <ArrowUpRight
                className="ml-0.5 inline size-3.5"
                aria-hidden="true"
              />
            </a>
          ) : (
            <strong className="font-semibold text-foreground">
              {project.title}
            </strong>
          )}{" "}
          {project.description}
        </p>
      ))}
      {exp.blogSlugs && (
        <WroteAbout slugs={exp.blogSlugs} titles={postTitles} />
      )}
    </details>
  );
}

/** The current role in full, earlier roles and degrees one line each. */
export function HomeExperience({
  postTitles,
}: {
  postTitles: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const th = useTranslations("home");
  const [current, ...earlier] = experiences;

  const period = (e: Experience) => {
    const from = year(e.startDate);
    const to = e.endDate ? year(e.endDate) : th("now");
    return from === to ? from : `${from} – ${to}`;
  };

  return (
    <Block id="experience" title={t("experience_title")}>
      {current && (
        <article>
          <p className="text-sm tabular-nums text-muted-foreground">
            {period(current)}
          </p>
          <div className="mt-1">
            <RoleHeading exp={current} large />
          </div>
          <p className="mt-1 text-muted-foreground">{current.description}</p>
          <Bullets items={current.responsibilities.slice(0, 3)} />
          <p className="mt-3 text-sm text-muted-foreground">
            {current.skills.join(" · ")}
          </p>
          <RoleDetails exp={current} shown={3} postTitles={postTitles} />
        </article>
      )}

      <ul className="mt-8 divide-y divide-border border-y border-border">
        {earlier.map((exp) => (
          <li
            key={exp.id}
            className="grid gap-x-4 gap-y-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)]"
          >
            <span className="text-sm tabular-nums text-muted-foreground">
              {period(exp)}
            </span>
            <div>
              <RoleHeading exp={exp} />
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {exp.description}
              </p>
              <RoleDetails exp={exp} postTitles={postTitles} />
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 text-sm font-semibold text-foreground">
        {t("education_title")}
      </h3>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {educations.map((edu) => (
          <li key={edu.level}>
            {edu.level}, {edu.degree} · TAR UMT · {year(edu.startDate)}–
            {year(edu.endDate)} · {Number(edu.cgpa).toFixed(2)} CGPA
          </li>
        ))}
      </ul>
    </Block>
  );
}
