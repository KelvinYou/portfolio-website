"use client";

import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { resumeRoute } from "@/constants";
import type { MascotPose } from "@/types";

/**
 * The hero's two actions. Hover and focus tell the mascot which pose to take,
 * so the parent owns the pose state and passes these setters down.
 */
export function HeroActions({
  setHoveredPose,
  setFocusedPose,
}: {
  setHoveredPose: (pose: MascotPose | null) => void;
  setFocusedPose: (pose: MascotPose | null) => void;
}) {
  const t = useTranslations("hero");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  const poseHandlers = (pose: MascotPose) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") {
        setFocusedPose(null);
        setHoveredPose(pose);
      }
    },
    onPointerLeave: () => setHoveredPose(null),
    onFocus: () => {
      setHoveredPose(null);
      setFocusedPose(pose);
    },
    onBlur: () => setFocusedPose(null),
  });

  return (
    <>
      {/* Primary: a lit pill. The conic sheen sweeps on hover only. */}
      <Link
        href="#architecture"
        {...poseHandlers("point")}
        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background shadow-[0_0_40px_-8px_var(--primary)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        <span className="relative">{t("cta_primary")}</span>
        <ArrowRight
          className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>

      {/* /resume is the PDF, so this leaves the app: plain anchor, new tab, no
          locale prefix. */}
      <a
        href={resumeRoute}
        {...poseHandlers("think")}
        target="_blank"
        rel="noopener"
        className="cine-glass inline-flex items-center gap-2 !rounded-full px-6 py-3.5 text-sm font-medium text-foreground transition-colors duration-300 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
        {tNav("resume")}
        <span className="sr-only"> {tCommon("pdf_new_tab")}</span>
      </a>
    </>
  );
}
