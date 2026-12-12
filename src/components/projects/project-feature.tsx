"use client";

import Image from "next/image";
import { WroteAbout } from "@/components/blog/wrote-about";
import { COVERS } from "@/components/cinematic/project-card";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { Artifact } from "@/components/project-row";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

/**
 * A system or product on /projects as an exhibit: key art on one side, the
 * claim and its measured result on the other, sides alternating down the page.
 * Every `data-*` hook is animated by `use-projects-motion.ts`; the rendered
 * panel is complete without it.
 */

/** Cover for a project with no key art: a lit grid and its headline number. */
function GeneratedCover({ project }: { project: Project }) {
  const mark = project.outcome?.[0]?.value ?? String(project.year);
  return (
    <div
      data-cover-img=""
      className="absolute -inset-y-[10%] inset-x-0 bg-[#07090d]"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="absolute left-[15%] top-[20%] size-[55%] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.35),transparent_65%)] blur-2xl" />
      <div className="absolute bottom-[10%] right-[10%] size-[50%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.4),transparent_65%)] blur-2xl" />
      <p className="absolute inset-0 flex items-center justify-center font-mono text-[clamp(4rem,11vw,9rem)] font-semibold tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)]">
        {mark}
      </p>
    </div>
  );
}

function RisingTitle({ text }: { text: string }) {
  return (
    <h3
      aria-label={text}
      className="font-heading text-4xl font-semibold leading-[1] tracking-[-0.04em] text-foreground md:text-5xl"
    >
      {text.split(" ").map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="mr-[0.22em] inline-block overflow-hidden pb-[0.1em] align-bottom last:mr-0"
        >
          <span data-word="" className="inline-block">
            {word}
          </span>
        </span>
      ))}
    </h3>
  );
}

export function ProjectFeature({
  project,
  number,
  eyebrow,
  flip,
  postTitles,
}: {
  project: Project;
  /** Two-digit position in the whole archive, e.g. "03". */
  number: string;
  eyebrow: string;
  /** Art on the right instead of the left. */
  flip: boolean;
  postTitles?: Record<string, string>;
}) {
  const cover = COVERS[project.id];

  return (
    <article
      data-feature={flip ? "right" : "left"}
      className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-12"
    >
      <div
        className={cn(
          "md:sticky md:top-28 md:col-span-7",
          flip && "md:order-2",
        )}
      >
        <div
          data-cover=""
          onPointerMove={moveSpotlight}
          className="cine-spotlight group relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-[var(--glass-border)] bg-[#07090d] shadow-[0_50px_120px_-60px_var(--glow-a)]"
        >
          {cover ? (
            <div
              data-cover-img=""
              className="absolute -inset-y-[10%] inset-x-0"
            >
              <Image
                src={cover}
                alt=""
                fill
                sizes="(min-width: 768px) 58vw, 100vw"
                className="object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-105"
              />
            </div>
          ) : (
            <GeneratedCover project={project} />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#07090d]/90 via-transparent to-[#07090d]/30"
          />
          <p className="absolute left-6 top-6 font-mono text-xs tracking-[0.2em] text-white/75">
            {number}
          </p>
          <p className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.22em] text-white/75">
            {eyebrow} · {project.year}
          </p>
        </div>
      </div>

      <div
        className={cn("min-w-0 md:col-span-5 md:pt-6", flip && "md:order-1")}
      >
        <p
          data-rise=""
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary-ink"
        >
          {number} — {eyebrow}
        </p>
        <div className="mt-5">
          <RisingTitle text={project.title} />
        </div>
        <p
          data-rise=""
          className="mt-6 text-[15px] leading-relaxed text-foreground/85 md:text-base"
        >
          {project.claim}
        </p>

        {project.outcome && project.outcome.length > 0 ? (
          <dl
            data-rise=""
            className="mt-8 grid grid-cols-2 gap-6 border-t border-[var(--glass-border)] pt-6"
          >
            {project.outcome.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-4xl font-semibold leading-none tracking-[-0.04em] tabular-nums md:text-5xl">
                  {/* Gradient on the span itself: the count-up makes it an
                      inline-block, which a parent's text clip won't reach. */}
                  <span data-count="" className="cine-accent-text">
                    {item.value}
                  </span>
                </dt>
                <dd className="mt-3 text-xs leading-snug text-muted-foreground">
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p data-rise="" className="mt-8 text-xs text-subtle">
            No measured result
          </p>
        )}

        <div data-rise="" className="mt-7">
          <Artifact project={project} />
        </div>

        <ul
          data-rise=""
          className="mt-7 flex flex-wrap gap-2"
          aria-label="Stack"
        >
          {project.techStacks.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1 font-mono text-[11px] text-muted-foreground"
            >
              {tech}
            </li>
          ))}
        </ul>

        {postTitles && project.blogSlugs && project.blogSlugs.length > 0 && (
          <div data-rise="">
            <WroteAbout slugs={project.blogSlugs} titles={postTitles} />
          </div>
        )}
      </div>
    </article>
  );
}
