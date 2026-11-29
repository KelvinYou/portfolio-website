"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { HeroVisual } from "@/components/sections/hero-visual";
import { FileText } from "lucide-react";
import { HeroAsk } from "@/components/sections/hero-ask";
import { HERO_ACTIONS_ATTR } from "@/lib/use-hero-actions-in-view";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { personalInfo, resumeRoute } from "@/constants";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { MascotPose } from "@/types";

export function HeroSection() {
  const t = useTranslations("hero");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const [hoveredPose, setHoveredPose] = useState<MascotPose | null>(null);
  const [focusedPose, setFocusedPose] = useState<MascotPose | null>(null);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pb-20 pt-32 md:py-32"
    >
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          {/* Left: Content */}
          <div className="max-w-3xl">
            {/* Name — the only element at display scale. */}
            {/* The page's one orchestrated moment: the name rises out of its own
                line box. Everything else on the page renders in place. */}
            <h1 className="hero-heading">
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: 60 }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {/* The name itself, not a greeting around it. A name
                      doesn't translate, so it lives in data.ts, not in the
                      message catalogues. */}
                  <span className="inline-block text-foreground">
                    {personalInfo.name}
                  </span>
                </motion.div>
              </div>
            </h1>

            {/* Role — demoted to a label. It was competing with the name at
                near-display size, which left nothing for the sentence. */}
            <motion.p
              className="mt-4 text-base text-muted-foreground sm:text-lg"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              {t("role", { title: personalInfo.title })}
            </motion.p>

            {/* Lead. The hero used to render no prose at all — only labels,
                counters and a stat dump — which is what made it read as a
                spec sheet. This sentence is the whole positioning. */}
            <motion.p
              className="mt-7 max-w-xl text-lg leading-snug text-foreground/90 sm:text-xl md:text-2xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.5,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ letterSpacing: "-0.01em" }}
            >
              {t("lead", { lead: personalInfo.lead })}
            </motion.p>

            {/* The assistant, inline. Asking opens the full-screen chat. */}
            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.58 }}
            >
              <HeroAsk />
            </motion.div>

            {/* Actions — the hero had none. The counters that used to sit
                here (years, project count) are the weakest numbers on the
                page and are covered by the About proof row. */}
            <motion.div
              {...{ [HERO_ACTIONS_ATTR]: "" }}
              className="mt-6 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62 }}
            >
              <Link
                href="#projects"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    setFocusedPose(null);
                    setHoveredPose("point");
                  }
                }}
                onPointerLeave={() => setHoveredPose(null)}
                onFocus={() => {
                  setHoveredPose(null);
                  setFocusedPose("point");
                }}
                onBlur={() => setFocusedPose(null)}
                // The accent fills the one primary action and echoes the
                // mascot's cyan; the name stays ink. `primary-ink` is the
                // raw cyan in dark and a deep teal (6:1) in light.
                className={cn(
                  buttonVariants(),
                  "cursor-pointer rounded-xl px-6 py-3 font-semibold",
                  "bg-primary-ink text-background hover:bg-primary-ink/90",
                )}
              >
                {t("cta_primary")}
              </Link>
              {/* /resume is the PDF, so this leaves the app: plain anchor,
                    new tab, no locale prefix. */}
              <a
                href={resumeRoute}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    setFocusedPose(null);
                    setHoveredPose("think");
                  }
                }}
                onPointerLeave={() => setHoveredPose(null)}
                onFocus={() => {
                  setHoveredPose(null);
                  setFocusedPose("think");
                }}
                onBlur={() => setFocusedPose(null)}
                target="_blank"
                rel="noopener"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "rounded-xl px-6 py-3 cursor-pointer border-border transition-all duration-300 hover:border-primary/40 hover:bg-card hover:text-foreground",
                )}
              >
                <FileText className="mr-2 h-4 w-4" aria-hidden="true" />{" "}
                {tNav("resume")}
                <span className="sr-only"> {tCommon("pdf_new_tab")}</span>
              </a>
            </motion.div>
          </div>

          <HeroVisual pose={hoveredPose ?? focusedPose ?? "work"} />
        </div>
      </div>
    </section>
  );
}
