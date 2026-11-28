"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { HeroVisual } from "@/components/sections/hero-visual";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { OPEN_CHAT_EVENT } from "@/components/chat/ask-kelvin";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { personalInfo, resumeRoute } from "@/constants";
import { SocialLinks } from "@/components/base/social-links";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { MascotPose } from "@/types";

export function HeroSection() {
  const t = useTranslations("hero");
  const tCommon = useTranslations("common");
  const [hoveredPose, setHoveredPose] = useState<MascotPose | null>(null);
  const [focusedPose, setFocusedPose] = useState<MascotPose | null>(null);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pb-20 pt-32 md:py-32"
    >
      {/* Ambient background glow */}
      <div className="hero-ambient" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute right-0 top-1/4 w-96 h-96 rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute left-1/4 bottom-1/4 w-64 h-64 rounded-full bg-primary/3 blur-[100px]" />
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          {/* Left: Content */}
          <div className="max-w-3xl">
            {/* Name — the only element at display scale. */}
            <motion.h1
              className="hero-heading"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.15,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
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
                  <span className="inline-block text-primary-ink">
                    {personalInfo.name}
                  </span>
                </motion.div>
              </div>
            </motion.h1>

            {/* Role — demoted to a label. It was competing with the name at
                near-display size, which left nothing for the sentence. */}
            <motion.p
              className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground sm:text-sm"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              {t("role")}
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
              {t("lead")}
            </motion.p>

            {/* Actions — the hero had none. The counters that used to sit
                here (years, project count) are the weakest numbers on the
                page and are covered by the About proof row. */}
            <motion.div
              className="mt-9 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62 }}
            >
              <MagneticButton>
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
                  className={cn(
                    buttonVariants(),
                    "group rounded-xl px-6 py-3 font-semibold cursor-pointer btn-bold-hover",
                  )}
                >
                  {t("cta_primary")}
                  <ArrowRight
                    className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </MagneticButton>
              <MagneticButton>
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
                  aria-label="Open my resume PDF in a new tab"
                >
                  <FileText className="mr-2 h-4 w-4" aria-hidden="true" />{" "}
                  {tCommon("view_resume")}
                </a>
              </MagneticButton>
              {/* Hands the reader to the site assistant, which answers from
                  the same records as the page and links its sources. */}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
                className="group inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Sparkles
                  className="h-4 w-4 transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
                <span className="border-b border-border pb-0.5 group-hover:border-primary">
                  {t("cta_ask")}
                </span>
              </button>
            </motion.div>

            {/* Social links */}
            <motion.div
              className="mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.72 }}
            >
              <SocialLinks />
            </motion.div>
          </div>

          <HeroVisual pose={hoveredPose ?? focusedPose ?? "work"} />
        </div>
      </div>
    </section>
  );
}
