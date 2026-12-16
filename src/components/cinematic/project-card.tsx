"use client";

import Image from "next/image";
import { Artifact, Evidence } from "@/components/project-row";
import {
  DEVICE_COVERS,
  DeviceCover,
} from "@/components/cinematic/device-cover";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

/** Key art per featured project, generated for the cinematic redesign. */
export const COVERS: Record<string, string> = {
  "multi-agent-stock-analysis": "/images/cinematic/project-stock-agents.jpg",
  "personal-os": "/images/cinematic/project-personal-os.jpg",
  "personal-website": "/images/cinematic/project-personal-website.jpg",
};

/**
 * One frame of the projects reel: key art on top, the claim and its measured
 * result below, all inside a glass panel that lights up under the pointer.
 */
export function ProjectCard({
  project,
  index,
  total,
  eyebrow,
  className,
}: {
  project: Project;
  index: number;
  total: number;
  eyebrow: string;
  className?: string;
}) {
  const cover = COVERS[project.id];
  const device = DEVICE_COVERS[project.id];
  const real = !!device;
  const number = String(index + 1).padStart(2, "0");

  return (
    <article
      onPointerMove={moveSpotlight}
      className={cn(
        "cine-glass cine-spotlight group flex flex-col overflow-hidden",
        className,
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-[1.45rem] bg-[#07090d]">
        {device ? (
          <DeviceCover source={device} lift />
        ) : (
          cover && (
            <Image
              src={cover}
              alt=""
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
            />
          )
        )}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090d]",
            real
              ? "h-[38%] via-[#07090d]/50 to-transparent"
              : "inset-y-0 via-[#07090d]/20 to-transparent",
          )}
        />
        <p
          className={cn(
            "absolute left-6 top-6 font-mono text-xs tracking-[0.2em] text-white/70",
            real &&
              "rounded-full bg-black/55 px-3 py-1 text-white backdrop-blur",
          )}
        >
          {number} / {String(total).padStart(2, "0")}
        </p>
        <h3 className="absolute bottom-6 left-6 right-6 font-heading text-3xl font-semibold leading-[1] tracking-[-0.04em] text-white md:text-5xl">
          {project.title}
        </h3>
      </div>

      <div className="grid flex-1 gap-8 p-6 md:grid-cols-[minmax(0,1fr)_12rem] md:p-7">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-ink">
            {eyebrow} · {project.year}
          </p>
          <p className="mt-4 text-lg leading-snug text-foreground/90 md:text-xl">
            {project.pitch ?? project.claim}
          </p>
        </div>
        <div className="space-y-6">
          <Evidence outcome={project.outcome} size="row" />
          <Artifact project={project} />
        </div>
      </div>
    </article>
  );
}
