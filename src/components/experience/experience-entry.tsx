"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import { WroteAbout } from "@/components/blog/wrote-about";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { EntryPhotos } from "@/components/gallery/entry-photos";
import { ArtifactLink } from "@/components/project-row";
import { ScrollTrigger } from "@/lib/gsap";
import { cn, formatTenure, tenureMonths } from "@/lib/utils";
import type { Experience, WorkProject } from "@/types";

/**
 * A role as one frame of the career reel: a lit glass panel whose headline —
 * title, company, years, the measured claim — always shows, with the detail
 * (responsibilities, stack, shipped work, write-ups) behind a disclosure.
 *
 * The tenure bar keeps the old rail's argument: its length is proportional to
 * time served, so a four-month internship (drawn dashed) cannot look like a
 * two-year role. `use-experience-motion.ts` animates the `data-*` hooks here.
 */

/**
 * A measured token: `40%`, `20,000+`, `60KB`, `8s`, `500K`. Deliberately narrow
 * — the unit list is closed so prose like "React 19" or "Web Workers" can't get
 * dragged into the mono face, and a unit must end its word (`2.5 minutes`
 * stays `2.5`, not `2.5 m`).
 */
const MEASURE =
  /\d[\d,.]*(?:\s?(?:%|KB|MB|GB|K|M|x|ms|min|mos?|fps|s|h)(?![A-Za-z]))?\+?/gi;

/**
 * Body text with its measurements set in the utility face — the numbers are
 * the credible part of a claim. Each one carries `data-count` so the card's
 * entrance can roll it up from zero.
 */
export function Measured({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(MEASURE)) {
    const start = match.index;

    // Skips digits sitting inside a word — `IE11`, `H2`. A lookbehind would say
    // this in the pattern itself, but it isn't safe on every Safari we serve.
    if (start > 0 && /[A-Za-z]/.test(text[start - 1])) continue;

    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <span
        key={start}
        data-count=""
        className="font-mono text-[0.94em] font-medium tabular-nums text-foreground"
      >
        {match[0]}
      </span>,
    );
    cursor = start + match[0].length;
  }

  parts.push(text.slice(cursor));
  return <>{parts}</>;
}

/** Title split into masked words so each can rise into place. */
function RisingTitle({ text, className }: { text: string; className: string }) {
  return (
    <h3 className={className} aria-label={text}>
      {text.split(" ").map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
        >
          <span data-word="" className="inline-block will-change-transform">
            {word}
          </span>
        </span>
      ))}
    </h3>
  );
}

function TenureBar({
  months,
  max,
  dashed,
}: {
  months: number;
  max: number;
  dashed: boolean;
}) {
  const width = `${Math.max(8, Math.min(100, (months / max) * 100))}%`;
  return (
    <div className="flex items-center gap-4" data-rise="">
      <div aria-hidden="true" className="relative h-px flex-1 bg-border">
        <div
          className={cn(
            "absolute inset-y-0 left-0",
            dashed
              ? "bg-[linear-gradient(to_right,currentColor_55%,transparent_55%)] bg-[length:7px_1px] bg-repeat-x text-foreground/40"
              : "bg-foreground/35",
          )}
          style={{ width }}
        >
          {/* Accent drawn over the bar as the card scrolls past (useScrollDrawnRules). */}
          <span
            data-drawn-rule="x"
            className={cn(
              "absolute -inset-y-px left-0 right-0 origin-left scale-x-0 bg-gradient-to-r from-primary to-[#7c5cff] shadow-[0_0_14px_var(--glow-a)]",
              dashed &&
                "[mask-image:linear-gradient(to_right,#000_55%,transparent_55%)] [mask-size:7px_3px] [mask-repeat:repeat-x]",
            )}
          />
        </div>
      </div>
      <span className="font-mono text-[11px] tabular-nums text-subtle">
        {formatTenure(months)}
      </span>
    </div>
  );
}

/** Something shipped inside the role. Indented off a rule, not boxed in a card. */
function DeliveredProject({ project }: { project: WorkProject }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h4 className="font-heading text-base font-semibold tracking-tight text-foreground">
          {project.title}
        </h4>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {project.demo && (
            <ArtifactLink
              href={project.demo}
              title={project.title}
              kind="demo"
            />
          )}
          {project.github && (
            <ArtifactLink
              href={project.github}
              title={project.title}
              kind="repo"
            />
          )}
        </div>
      </div>
      <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
        <Measured text={project.description} />
      </p>
      <p className="mt-3 text-xs leading-relaxed text-subtle">
        {project.techStacks.join(", ")}
      </p>
    </div>
  );
}

function RoleDetail({
  exp,
  postTitles,
}: {
  exp: Experience;
  postTitles?: Record<string, string>;
}) {
  return (
    <div className="pt-8">
      {/* En dashes, not bullets: these are claims, not a ranked list. */}
      <ul className="space-y-3.5">
        {exp.responsibilities.map((resp) => (
          <li
            key={resp}
            className="grid grid-cols-[1.25rem_minmax(0,1fr)] text-sm leading-relaxed text-muted-foreground"
          >
            <span className="text-primary-ink" aria-hidden="true">
              —
            </span>
            <span className="max-w-[62ch]">
              <Measured text={resp} />
            </span>
          </li>
        ))}
      </ul>

      <ul className="mt-7 flex flex-wrap gap-2" aria-label="Stack">
        {exp.skills.map((skill) => (
          <li
            key={skill}
            className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {skill}
          </li>
        ))}
      </ul>

      {exp.projects && exp.projects.length > 0 && (
        <div className="mt-8 space-y-7 border-l border-primary/40 pl-6 md:pl-7">
          {exp.projects.map((project) => (
            <DeliveredProject key={project.title} project={project} />
          ))}
        </div>
      )}

      {exp.blogSlugs && exp.blogSlugs.length > 0 && (
        <WroteAbout slugs={exp.blogSlugs} titles={postTitles} />
      )}

      <EntryPhotos photos={exp.photos} />
    </div>
  );
}

export const ExperienceEntry = React.memo(function ExperienceEntry({
  experience: exp,
  index,
  total,
  maxMonths,
  isCurrent = false,
  open,
  onToggle,
  labels,
  postTitles,
}: {
  experience: Experience;
  index: number;
  total: number;
  /** Longest tenure in the list; sets the tenure bar's full length. */
  maxMonths: number;
  isCurrent?: boolean;
  open: boolean;
  onToggle: (id: string) => void;
  labels: { open: string; close: string; now: string };
  postTitles?: Record<string, string>;
}) {
  const months = tenureMonths(exp.startDate, exp.endDate);
  const isInternship = exp.type.toLowerCase().includes("intern");
  const detailId = `role-detail-${exp.id}`;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <article
      id={`role-${exp.id}`}
      data-role-card=""
      onPointerMove={moveSpotlight}
      className={cn(
        "cine-glass cine-spotlight group scroll-mt-28 p-6 md:p-10",
        isCurrent &&
          "border-primary/30 shadow-[inset_0_1px_0_var(--glass-highlight),0_40px_120px_-50px_var(--glow-a)]",
      )}
    >
      <header
        data-rise=""
        className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle"
      >
        <span className="text-primary-ink">
          {pad(index + 1)} / {pad(total)}
        </span>
        <span>
          {exp.type} · {exp.location}
        </span>
        <span className="ml-auto flex items-center gap-2 tabular-nums text-muted-foreground">
          {exp.startDate.slice(0, 4)} — {exp.endDate?.slice(0, 4) ?? labels.now}
          {isCurrent && (
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
          )}
        </span>
      </header>

      <div className="mt-8 flex items-start gap-5">
        {exp.logo && (
          <div className="hidden shrink-0 rounded-2xl border border-[var(--glass-border)] bg-white/90 p-2 shadow-[0_10px_30px_-12px_var(--glow-a)] sm:block">
            <Image
              src={exp.logo}
              alt=""
              width={40}
              height={40}
              aria-hidden="true"
              className="size-10 rounded-lg object-contain grayscale transition duration-500 group-hover:grayscale-0"
            />
          </div>
        )}
        <div className="min-w-0">
          <RisingTitle
            text={exp.title}
            className={cn(
              "font-heading font-semibold leading-[1.02] tracking-[-0.035em] text-foreground",
              isCurrent ? "text-4xl md:text-6xl" : "text-3xl md:text-4xl",
            )}
          />
          <p data-rise="" className="mt-3 text-sm text-muted-foreground">
            {exp.companyUrl ? (
              <a
                href={exp.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                {exp.company}
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="font-medium text-foreground">{exp.company}</span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <TenureBar months={months} max={maxMonths} dashed={isInternship} />
      </div>

      <p
        data-rise=""
        className={cn(
          "mt-7 max-w-[62ch] leading-relaxed text-muted-foreground",
          isCurrent ? "text-base md:text-lg" : "text-sm md:text-base",
        )}
      >
        <Measured text={exp.description} />
      </p>

      <button
        type="button"
        data-rise=""
        onClick={() => onToggle(exp.id)}
        aria-expanded={open}
        aria-controls={detailId}
        className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] py-2 pl-4 pr-3 text-[13px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {open ? labels.close : labels.open}
        <Plus
          className={cn(
            "size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            open && "rotate-[135deg] text-primary-ink",
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            // Height animates from 0; trigger positions below are stale until it settles.
            onAnimationComplete={() => ScrollTrigger.refresh()}
            className="overflow-hidden"
          >
            <RoleDetail exp={exp} postTitles={postTitles} />
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
});
