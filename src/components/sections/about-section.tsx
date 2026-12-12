"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { UnifiedSectionHeader } from "@/components/base/unified-section-header";
import { quietlyWrongCases } from "@/constants";
import { Paths } from "@/enums";
import { moveSpotlight } from "@/components/cinematic/atmosphere";

/**
 * "How I Work", shown rather than claimed.
 *
 * A quietly wrong system is one whose own report says everything is fine.
 * Each case is set as exactly that contrast: the system's claim in its own
 * voice (monospace, with a confident check), then what actually happened at
 * reading size, then the cause. Every case is a published write-up the row
 * links to, and the intro column holds the only homepage route into the full
 * archive.
 *
 * The intro stays pinned beside the cases on wide screens, an editorial split
 * no other section uses, so this one reads as a different kind of evidence
 * from the Projects and Experience ledgers around it.
 *
 * It replaced three proof figures that repeated the hero, Projects and
 * Experience, and a page-wide portrait that said nothing about the work.
 */
export function AboutSection({
  postTitles = {},
}: {
  /** Slug to title, read on the server by the page. */
  postTitles?: Record<string, string>;
}) {
  const t = useTranslations("sections");
  const postCount = Object.keys(postTitles).length;
  // A case whose post was renamed or removed is dropped, not left dead.
  const cases = quietlyWrongCases.filter((c) => postTitles[c.slug]);

  return (
    <section id="about" className="py-32 md:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid max-w-6xl gap-x-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="md:sticky md:top-28 md:self-start">
            <UnifiedSectionHeader
              index="02"
              title={t("about_heading")}
              subtitle={t("about_hook")}
            />
            <Link
              href={Paths.Blog}
              className="group -mt-10 mb-12 inline-flex items-center gap-2 text-[13px] font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary-ink hover:decoration-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:-mt-14 md:mb-0"
            >
              {t("about_all_posts", { count: postCount })}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul data-reveal="stagger" className="space-y-4">
            {cases.map((c) => (
              <li
                key={c.id}
                onPointerMove={moveSpotlight}
                className="cine-glass cine-spotlight transition-transform duration-500 hover:-translate-y-1"
              >
                <Link
                  href={`${Paths.Blog}/${c.slug}`}
                  className="group block rounded-[inherit] p-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-9"
                >
                  {/* The system's own report — the part that was wrong. */}
                  <span className="flex items-center gap-2 font-mono text-xs text-subtle">
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-primary-ink"
                      aria-hidden="true"
                    />
                    {t(`about_cases.${c.id}.claim`)}
                  </span>
                  <span className="mt-3 block font-heading text-xl font-semibold leading-snug tracking-tight text-foreground underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-200 group-hover:decoration-primary-ink md:text-2xl">
                    {t(`about_cases.${c.id}.reality`)}
                  </span>
                  <span className="mt-3 block max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
                    {t(`about_cases.${c.id}.cause`)}
                  </span>
                  <span className="sr-only"> — {postTitles[c.slug]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
