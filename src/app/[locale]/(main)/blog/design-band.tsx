"use client";

import { useTranslations } from "next-intl";
import { ReadingBand } from "@/components/layout/reading-grid";
import { architectureDesigns } from "@/constants";
import { Paths } from "@/enums";
import { Link } from "@/i18n/navigation";

/** The reference designs, listed with the notes they used to sit beside. */
export function DesignBand() {
  const t = useTranslations("architecture");
  const th = useTranslations("home");

  return (
    <div
      role="region"
      aria-labelledby="design-heading"
      className="mb-12 sm:mb-16"
    >
      <ReadingBand
        label={
          <h2
            id="design-heading"
            className="font-heading text-2xl font-semibold tracking-tight"
          >
            {th("kind_design")}
          </h2>
        }
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {architectureDesigns.map(({ slug }) => (
            <li key={slug}>
              <Link
                href={`${Paths.Architecture}/${slug}`}
                className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 hover:border-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-sm text-primary-ink">
                  {t("reference")}
                </span>
                <span className="mt-2 block font-heading text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {t(`designs.${slug}.title`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </ReadingBand>
    </div>
  );
}
