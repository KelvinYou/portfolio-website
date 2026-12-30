"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { UnifiedSectionHeader } from "@/components/base/unified-section-header";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { architectureDesigns } from "@/constants";
import { Paths } from "@/enums";
import { Link } from "@/i18n/navigation";

/** The reference designs: the problem, then the decision, then the evidence. */
export function ArchitectureSection() {
  const t = useTranslations("architecture");
  return (
    <section id="architecture" className="py-32 md:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSectionHeader
          index="02"
          title={t("title")}
          subtitle={t("subtitle")}
        />
        <ul data-reveal="stagger" className="max-w-5xl space-y-6">
          {architectureDesigns.map(({ slug }) => (
            <li
              key={slug}
              onPointerMove={moveSpotlight}
              className="cine-glass cine-spotlight"
            >
              <Link
                href={`${Paths.Architecture}/${slug}`}
                className="group block rounded-[inherit] p-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-10"
              >
                <span className="text-xs text-subtle">{t("reference")}</span>
                <h3 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground md:text-4xl">
                  {t(`designs.${slug}.title`)}
                </h3>
                <span className="mt-6 grid gap-6 text-base leading-relaxed md:grid-cols-2">
                  <span className="text-muted-foreground">
                    {t(`designs.${slug}.problem`)}
                  </span>
                  <span className="text-foreground">
                    {t(`designs.${slug}.decision`)}
                  </span>
                </span>
                <span className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-sm">
                  <span className="text-muted-foreground">
                    {t(`designs.${slug}.evidence`)}
                  </span>
                  <span className="inline-flex items-center gap-2 font-semibold text-foreground group-hover:text-primary-ink">
                    {t("read")}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
