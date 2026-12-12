"use client";

import { useTranslations } from "next-intl";
import { useCallback, useMemo, useRef, useState } from "react";
import { experiences } from "@/constants";
import { useScrollDrawnRules } from "@/lib/use-scroll-drawn-rules";
import { tenureMonths } from "@/lib/utils";
import { ChapterRail } from "@/components/experience/chapter-rail";
import { ExperienceEntry } from "@/components/experience/experience-entry";
import { useExperienceMotion } from "@/components/experience/use-experience-motion";
import { UnifiedSectionHeader } from "@/components/base/unified-section-header";

/**
 * The career as a reel of chapters. On wide screens a sticky rail tracks the
 * role at the reading line (rolling year, scrubbed spine); every role is a lit
 * glass card whose headline always shows. Only the latest opens by default —
 * all five laid out flat ran to ~3,900px and buried the one a reader came for.
 */
export function ExperiencesSection({
  postTitles,
}: {
  /** Slug to title for the write-up links, read on the server by the page. */
  postTitles?: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(experiences[0] ? [experiences[0].id] : []),
  );

  const maxMonths = useMemo(
    () =>
      Math.max(
        1,
        ...experiences.map((e) => tenureMonths(e.startDate, e.endDate)),
      ),
    [],
  );

  const toggle = useCallback((id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const labels = useMemo(
    () => ({
      open: t("experience_details"),
      close: t("experience_details_hide"),
      now: "NOW",
    }),
    [t],
  );

  useExperienceMotion(sectionRef, setActive);
  useScrollDrawnRules(sectionRef);

  return (
    <section id="experience" ref={sectionRef} className="py-32 md:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSectionHeader
          index="04"
          title={t("experience_title")}
          subtitle={t("experience_subtitle")}
        />

        <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-20">
          <ChapterRail
            roles={experiences}
            active={active}
            label={t("experience_chapters")}
            now={labels.now}
          />

          <div data-role-list="" className="max-w-4xl space-y-8 md:space-y-10">
            {experiences.map((exp, index) => (
              <ExperienceEntry
                key={exp.id}
                experience={exp}
                index={index}
                total={experiences.length}
                maxMonths={maxMonths}
                isCurrent={!exp.endDate}
                open={openIds.has(exp.id)}
                onToggle={toggle}
                labels={labels}
                postTitles={postTitles}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
