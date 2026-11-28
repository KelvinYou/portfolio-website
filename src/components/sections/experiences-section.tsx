"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { experiences } from "@/constants";
import { ExperienceEntry } from "@/components/experience/experience-entry";
import { UnifiedSectionHeader } from "@/components/base/unified-section-header";
import { staggerContainer, defaultViewport } from "@/lib/animations";
import { cn } from "@/lib/utils";

export function ExperiencesSection({
  postTitles,
}: {
  /** Slug to title for the write-up links, read on the server by the page. */
  postTitles?: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const [showEarlier, setShowEarlier] = useState(false);

  // Only the latest role is open by default. All five laid out flat ran to
  // ~3,900px — longer than every other section combined — and buried the one
  // a reader came for under the ones they skim.
  const [latest, ...earlier] = experiences;

  return (
    <section id="experience">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSectionHeader
          title={t("experience_title")}
          subtitle={t("experience_subtitle")}
        />

        {/* Roles are stored newest first, so the current one leads and takes the
            heavier rule — the same weighting the projects ledger gives its lead. */}
        <motion.div
          className="max-w-5xl"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
        >
          {latest && (
            <ExperienceEntry
              experience={latest}
              isCurrent={!latest.endDate}
              postTitles={postTitles}
            />
          )}
        </motion.div>

        {earlier.length > 0 && (
          <div className="max-w-5xl">
            <button
              type="button"
              onClick={() => setShowEarlier((v) => !v)}
              aria-expanded={showEarlier}
              aria-controls="earlier-roles"
              className="mt-6 inline-flex items-center gap-2 border-b border-border pb-1 font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:border-primary hover:text-foreground"
            >
              {showEarlier
                ? t("experience_earlier_hide")
                : t("experience_earlier", { count: earlier.length })}
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-300",
                  showEarlier && "rotate-180",
                )}
                aria-hidden
              />
            </button>

            <AnimatePresence initial={false}>
              {showEarlier && (
                <motion.div
                  id="earlier-roles"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    {earlier.map((exp) => (
                      <ExperienceEntry
                        key={`${exp.company}-${exp.startDate}`}
                        experience={exp}
                        isCurrent={false}
                        postTitles={postTitles}
                      />
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
