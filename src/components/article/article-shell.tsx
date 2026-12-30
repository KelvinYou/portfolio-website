"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import {
  READING_CONTAINER,
  READING_GRID,
} from "@/components/layout/reading-grid";
import { Link } from "@/i18n/navigation";
import type { TocEntry } from "@/lib/blog-content";
import { cn } from "@/lib/utils";
import { ArticleOutline, ArticleRail } from "./toc";

const HEADING_OFFSET_PX = 96;

export interface ArticleShellProps {
  title: string;
  description?: string;
  backHref: string;
  backLabel: string;
  /** The line under the description: date, reading time and the like. */
  meta: React.ReactNode;
  toc: TocEntry[];
  /** Between the description and the outline. */
  summary?: React.ReactNode;
  /** Between the header and the body. */
  cover?: React.ReactNode;
  /** After the article. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** The reading page shared by blog posts and architecture designs. */
export function ArticleShell({
  title,
  description,
  backHref,
  backLabel,
  meta,
  toc,
  summary,
  cover,
  footer,
  children,
}: ArticleShellProps) {
  const activeId = useActiveHeading(toc);
  return (
    // A div: the layout's <main> already wraps every page.
    <div
      className={cn(
        READING_CONTAINER,
        READING_GRID,
        "pb-20 pt-20 text-foreground sm:pb-28 sm:pt-24",
      )}
    >
      <ArticleRail
        toc={toc}
        activeId={activeId}
        onItemClick={scrollToHeading}
      />
      {/* Text keeps a 44rem measure; a wide demo may use the whole column. */}
      <div className="mx-auto w-full min-w-0 max-w-[44rem] xl:col-start-2 xl:mx-0 xl:max-w-none [&>*]:max-w-[44rem]">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
        <header className="mt-3">
          <h1 className="text-balance font-heading text-[2rem] font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[2.75rem]">
            {title}
          </h1>
          {description && (
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground sm:text-xl sm:leading-relaxed">
              {description}
            </p>
          )}
          <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border pb-5 text-sm text-muted-foreground">
            {meta}
          </p>
          {summary}
          <ArticleOutline
            toc={toc}
            activeId={activeId}
            onItemClick={scrollToHeading}
          />
        </header>
        {cover}
        <article className="mdx-body mt-8">{children}</article>
        {footer}
      </div>
    </div>
  );
}

function scrollToHeading(id: string) {
  const element = document.getElementById(id);
  if (!element) return;

  const top =
    element.getBoundingClientRect().top + window.scrollY - HEADING_OFFSET_PX;
  window.scrollTo({ top, behavior: "instant" });
  // Move focus so keyboard and screen-reader users land in the section they
  // asked for instead of staying in the rail.
  element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });
}

/**
 * Which outline entry the reader is currently in.
 *
 * The previous implementation observed every `h1`–`h6` in the document — nav,
 * footer and comment-form headings included — kept whichever entry the browser
 * happened to report last, and ran its query on mount, before the article had
 * rendered at all. It only ever tracked the outline by accident.
 */
function useActiveHeading(toc: TocEntry[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (toc.length === 0) return;

    const ids = toc.map((entry) => entry.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }

        // Earliest visible heading in document order, so a section stays
        // current until the next one actually reaches the reading band. When
        // nothing is visible — mid-way through a long section — the previous
        // value is deliberately kept rather than cleared.
        const current = ids.find((id) => visible.has(id));
        if (current) setActiveId(current);
      },
      { rootMargin: `-${HEADING_OFFSET_PX}px 0px -60% 0px` },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [toc]);

  return activeId;
}
