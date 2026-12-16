"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { COVERS } from "@/components/cinematic/project-card";
import { DEVICE_COVERS } from "@/components/cinematic/device-cover";
import { projects } from "@/constants/data";
import { cn } from "@/lib/utils";
import { CapturePreview } from "./capture-preview";
import styles from "./screening.module.css";
import { useReelMotion } from "./use-reel-motion";

// The reel is curated by key art. The full archive stays in document order.
const frames = projects.filter((project) => COVERS[project.id]);
const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectReel() {
  const t = useTranslations("sections");
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const project = frames[index];
  const source = DEVICE_COVERS[project.id];
  const step = (delta: number) =>
    setIndex((i) => (i + delta + frames.length) % frames.length);

  useReelMotion(root, index);

  return (
    <div
      ref={root}
      role="region"
      aria-label={t("projects_page_eyebrow")}
      className="relative isolate overflow-hidden text-foreground dark:bg-black dark:text-white print:hidden"
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current =
          event.touches.length === 1 &&
          !(event.target as Element).closest("dialog")
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - touch.current.x;
        const dy = point.clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 2))
          step(dx < 0 ? 1 : -1);
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-transparent via-white/60 to-transparent dark:bg-linear-to-br dark:from-[var(--code-surface)] dark:via-black dark:to-black"
      >
        <div
          data-camera=""
          className="absolute inset-x-0 top-0 h-[min(82vw,43svh)] overflow-hidden max-lg:mask-b-from-75% lg:top-1/2 lg:-right-[9%] lg:left-[35%] lg:h-auto lg:-translate-y-[54%] lg:aspect-[8/5] lg:[mask-image:linear-gradient(90deg,transparent,black_27%),linear-gradient(0deg,transparent,black_18%,black_88%,transparent)] lg:[mask-composite:intersect]"
        >
          {frames.map((frame, i) => (
            <div
              key={frame.id}
              data-frame=""
              className={cn(
                "absolute inset-0",
                i === index ? "z-10" : "opacity-0",
              )}
            >
              <Image
                src={COVERS[frame.id]}
                fill
                alt=""
                sizes="(min-width:1024px) 80vw, 110vw"
                loading="eager"
                fetchPriority={i === 0 ? "high" : "low"}
                className={cn(
                  styles.keyArt,
                  "object-cover lg:object-contain",
                  frame.id === "personal-website" && "max-lg:object-[80%_50%]",
                )}
              />
            </div>
          ))}
          <div className="absolute inset-0 z-20 hidden dark:block bg-linear-to-b from-transparent via-transparent to-black lg:bg-linear-to-r lg:from-black/70 lg:via-transparent lg:to-transparent" />
        </div>
        <div className="absolute inset-0 hidden dark:block bg-linear-to-t from-black via-transparent to-transparent lg:via-35%" />
        <div className="gallery-grain absolute inset-0" />
      </div>

      <div className="container mx-auto flex min-h-[min(88svh,62rem)] flex-col justify-between px-5 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center pt-[min(65vw,34svh)] pb-5 sm:pb-8 lg:pt-12 lg:pb-12 xl:pt-16 xl:pb-14">
          <div className="w-full lg:w-[58%]">
            <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground dark:text-white/80">
              <span
                data-rule=""
                className="h-px w-10 origin-left bg-primary-ink"
              />
              <h1 className="tracking-wide text-primary-ink">
                {t("projects_page_title")}
              </h1>
              <span
                aria-hidden="true"
                className="text-foreground/40 dark:text-white/40"
              >
                /
              </span>
              {t(`projects_kind_${project.kind}`)}
              <span className="text-muted-foreground dark:text-white/70">
                {project.year}
              </span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <h2
                aria-label={project.title}
                className="mt-3 sm:mt-5 text-[clamp(2rem,11.4vw,4.5rem)] font-semibold leading-[0.99] tracking-[-0.065em] text-balance lg:text-[clamp(3rem,6.15vw,6.75rem)]"
              >
                {project.title.split(" ").map((word) => (
                  <span
                    key={word}
                    aria-hidden="true"
                    className="-my-[.09em] mr-[.19em] inline-block overflow-hidden py-[.09em] pr-[.06em] align-bottom last:mr-0"
                  >
                    <span data-reel-word="" className="inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h2>
              <p
                data-pitch=""
                className="mt-3 sm:mt-5 max-w-[40ch] text-[15px] leading-relaxed text-muted-foreground dark:text-white/80 lg:max-w-[min(40ch,38vw)] sm:text-lg xl:mt-7"
              >
                {project.pitch ?? project.claim}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm max-[360px]:gap-x-2 max-[360px]:text-xs sm:gap-x-6 font-semibold md:mt-9">
              {source ? (
                <CapturePreview
                  key={project.id}
                  source={source}
                  project={project}
                  art={COVERS[project.id]}
                />
              ) : (
                project.links?.repo && (
                  <a
                    href={project.links.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center gap-2 rounded-full bg-foreground px-5 text-background hover:bg-primary-ink dark:bg-white dark:text-black dark:hover:bg-primary"
                  >
                    {t("project_source")} <ArrowUpRight size={17} />
                  </a>
                )
              )}
              <a
                className="flex min-h-12 items-center gap-2 hover:text-primary-ink"
                href={`#${project.id}`}
              >
                {t("project_details")} <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </div>

        <div
          role="group"
          aria-label={t("projects_page_eyebrow")}
          className="flex items-center justify-between gap-4 pb-14 lg:pb-16"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              const next =
                (index +
                  (event.key === "ArrowRight" ? 1 : -1) +
                  frames.length) %
                frames.length;
              setIndex(next);
              event.currentTarget
                .querySelectorAll<HTMLButtonElement>("[data-thumb]")
                [next].focus();
            }
          }}
        >
          <div className="flex min-w-0 gap-2 sm:gap-5 lg:gap-8">
            {frames.map((frame, i) => (
              <button
                key={frame.id}
                type="button"
                data-thumb=""
                aria-label={frame.title}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className="group relative flex min-h-14 min-w-0 cursor-pointer items-center gap-3 border-b border-foreground/20 dark:border-white/25 pb-3 text-left text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:text-foreground dark:text-white/75 dark:hover:text-white dark:aria-pressed:text-white md:pb-5 xl:pr-5"
              >
                <span className="relative aspect-[1.55] w-16 max-w-full overflow-hidden rounded-sm ring-1 ring-border sm:w-24 dark:ring-0">
                  <Image
                    fill
                    alt=""
                    loading="eager"
                    fetchPriority="low"
                    sizes="96px"
                    src={COVERS[frame.id]}
                    className={cn(
                      styles.keyArt,
                      "object-cover opacity-65 group-hover:opacity-100 group-aria-pressed:opacity-100",
                    )}
                  />
                </span>
                <span className="hidden max-w-[15ch] xl:block">
                  {frame.title}
                </span>
                <span
                  data-track=""
                  className={cn(
                    "absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary-ink",
                    i !== index && "invisible",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-4 hidden font-mono text-sm sm:inline">
              {pad(index + 1)}{" "}
              <span className="text-muted-foreground dark:text-white/65">
                / {pad(frames.length)}
              </span>
            </span>
            {([-1, 1] as const).map((delta) => {
              const Arrow = delta === -1 ? ArrowLeft : ArrowRight;
              return (
                <button
                  key={delta}
                  type="button"
                  aria-label={t(
                    delta === -1 ? "previous_project" : "next_project",
                  )}
                  onClick={() => step(delta)}
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-foreground/30 transition-colors hover:border-foreground hover:bg-foreground hover:text-background dark:border-white/35 dark:hover:border-white dark:hover:bg-white dark:hover:text-black md:size-12"
                >
                  <Arrow size={20} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
