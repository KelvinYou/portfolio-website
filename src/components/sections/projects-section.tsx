"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { projects } from "@/constants";
import { UnifiedSectionHeader } from "@/components/base/unified-section-header";
import { ProjectCard } from "@/components/cinematic/project-card";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import type { ProjectKind } from "@/types";

const featured = projects.filter((project) => project.featured);

/** Desktop + motion allowed: the reel pins and runs sideways. */
const REEL_MEDIA = `(min-width: 1024px) and ${MOTION_OK}`;

/**
 * The projects reel. On wide screens the section pins and vertical scroll
 * drives the cards sideways past the viewport, one frame at a time. On phones,
 * or for readers who asked for less motion, the same cards sit in a native
 * horizontal scroller (desktop) or a plain stack (mobile).
 */
export function ProjectsSection() {
  const t = useTranslations("sections");
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const kindLabel: Record<ProjectKind, string> = {
    system: t("projects_kind_system"),
    product: t("projects_kind_product"),
    coursework: t("projects_kind_coursework"),
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(REEL_MEDIA, () => {
        const track = trackRef.current!;
        const viewport = viewportRef.current!;
        const distance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);

        gsap.set(viewport, { overflow: "visible" });
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: viewport,
            start: "center center",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="overflow-hidden py-32 md:py-40"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSectionHeader
          index="03"
          title={t("projects_title")}
          subtitle={t("projects_subtitle")}
        />
      </div>

      <div
        ref={viewportRef}
        className="lg:snap-x lg:snap-mandatory lg:overflow-x-auto"
      >
        <div
          ref={trackRef}
          className="container mx-auto flex flex-col gap-8 px-4 sm:px-6 lg:w-max lg:max-w-none lg:flex-row lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
        >
          {featured.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              total={featured.length}
              eyebrow={kindLabel[project.kind]}
              className="lg:w-[min(46vw,42rem)] lg:shrink-0 lg:snap-start"
            />
          ))}

          {/* Last frame: the way into the full archive. */}
          <Link
            href="/projects"
            className="cine-glass group flex min-h-48 items-center justify-center gap-3 p-10 font-heading text-2xl font-semibold tracking-tight text-foreground transition-colors hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-[22rem] lg:shrink-0 lg:snap-start"
          >
            {t("projects_see_all", { count: projects.length })}
            <ArrowRight
              className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-2"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
