import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { educations, experiences } from "@/constants";
import { formatCredential } from "@/lib/credential";
import type { Experience } from "@/types";
import { Block } from "./block";
import { CaseReviewFigure } from "./case-review-figure";
import { WorkDemo } from "./work-demo/work-demo";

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

/** What the headline leaves out: the rest of the work, stack and products. */
function RoleDetails({
  exp,
  shown = 0,
  stackShown = false,
  children,
}: {
  exp: Experience;
  /** How many leading bullets are already on screen, not repeated inside. */
  shown?: number;
  stackShown?: boolean;
  children?: React.ReactNode;
}) {
  const t = useTranslations("sections");
  const rest = exp.responsibilities.slice(shown);

  return (
    <details className="group/role mt-2">
      <summary
        className={`inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink ${focusRing}`}
      >
        <span className="group-open/role:hidden">
          {t("experience_details", { company: exp.company })}
        </span>
        <span className="hidden group-open/role:inline">
          {t("experience_details_hide")}
        </span>
      </summary>
      {rest.length > 0 && <Bullets items={rest} />}
      {children}
      {!stackShown && (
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
    </details>
  );
}

/** An internship: one line that opens to the rest. */
function InternshipRow({ exp, period }: { exp: Experience; period: string }) {
  return (
    <details className="group/role">
      <summary
        className={`grid min-h-11 cursor-pointer list-none items-center gap-x-4 py-3 hover:text-primary-ink sm:grid-cols-[7rem_minmax(0,1fr)] ${focusRing}`}
      >
        <span className="text-sm tabular-nums text-muted-foreground">
          {period}
        </span>
        <span className="flex items-center justify-between gap-3 font-semibold">
          {exp.title} · {exp.company}
          <ChevronDown
            className="size-4 shrink-0 text-subtle group-open/role:rotate-180"
            aria-hidden="true"
          />
        </span>
      </summary>
      <div className="pb-4 sm:pl-32">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {exp.description}
        </p>
        <Bullets items={exp.responsibilities} />
        <p className="mt-3 text-sm text-muted-foreground">
          {exp.skills.join(" · ")}
        </p>
        {exp.companyUrl && (
          <a
            href={exp.companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink ${focusRing}`}
          >
            {exp.company}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </details>
  );
}

/**
 * The current role as a demo to try, with a flow figure in its details. Earlier full-time roles show
 * their first responsibility; internships and degrees stay one line.
 */
export function HomeExperience() {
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
          <p className="mt-1 text-muted-foreground">{th("work.product")}</p>
          <WorkDemo />
          <p className="mt-4 text-sm text-muted-foreground">
            {current.skills.join(" · ")}
          </p>
          <RoleDetails exp={current} shown={3} stackShown>
            <CaseReviewFigure />
          </RoleDetails>
        </article>
      )}

      <ul className="mt-8 divide-y divide-border border-y border-border">
        {earlier.map((exp) => {
          if (exp.type === "Internship") {
            return (
              <li key={exp.id}>
                <InternshipRow exp={exp} period={period(exp)} />
              </li>
            );
          }
          return (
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
                <Bullets items={exp.responsibilities.slice(0, 1)} />
                <RoleDetails exp={exp} shown={1} />
              </div>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 text-sm font-semibold text-foreground">
        {t("education_title")}
      </h3>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {educations.map((edu) => (
          <li key={edu.level}>
            {formatCredential(edu.level, edu.degree)} · TAR UMT ·{" "}
            {year(edu.startDate)}–{year(edu.endDate)} ·{" "}
            {Number(edu.cgpa).toFixed(2)} CGPA
          </li>
        ))}
      </ul>
    </Block>
  );
}
