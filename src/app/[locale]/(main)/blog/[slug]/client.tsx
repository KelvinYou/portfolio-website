"use client";

import { AdjacentPosts } from "@/components/blog/adjacent-posts";
import { Comments } from "@/components/blog/comments";
import { ShareRow } from "@/components/blog/share-row";
import { ViewCounter } from "@/components/blog/view-counter";
import type { TocEntry } from "@/lib/blog-content";
import type { Post, PostMeta } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";
import { Atmosphere } from "@/components/cinematic/atmosphere";
import {
  ARTICLE_FADE,
  ARTICLE_LEAD,
  ArticleTitle,
  useArticleMotion,
} from "./article-motion";
import { useArticleBodyMotion } from "./article-body-motion";
import { KeyPoints } from "./key-points";
import { ArticleOutline, ArticleRail } from "./toc";

const HEADING_OFFSET_PX = 96;

export interface BlogPostClientProps {
  frontmatter: Post["frontmatter"];
  slug: string;
  toc: TocEntry[];
  readingMinutes: number;
  previous: PostMeta | null;
  next: PostMeta | null;
  children: React.ReactNode;
}

export function BlogPostClient({
  frontmatter,
  slug,
  toc,
  readingMinutes,
  previous,
  next,
  children,
}: BlogPostClientProps) {
  const t = useTranslations("blog");
  const activeId = useActiveHeading(toc);
  const root = useRef<HTMLDivElement>(null);
  useArticleMotion(root);
  useArticleBodyMotion(root);
  return (
    <Atmosphere>
      {/* A div: the layout's <main> already wraps every page. */}
      <div
        ref={root}
        className="mx-auto max-w-[46rem] px-5 pb-20 pt-24 text-foreground sm:px-8 sm:pb-28 sm:pt-28"
      >
        <div data-ap-progress="" aria-hidden="true" className="cine-progress" />
        <Link
          href="/blog"
          className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-primary-ink"
        >
          <ArrowLeft
            className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          {t("back")}
        </Link>
        {/* The rail is positioned against this wrapper, so it stays beside the
          title and article and stops before sharing and comments. */}
        <div className="relative">
          <ArticleRail
            toc={toc}
            activeId={activeId}
            onItemClick={scrollToHeading}
          />
          <header className="mt-7 sm:mt-10">
            <p
              {...ARTICLE_FADE}
              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground"
            >
              <span className="relative mr-1 flex h-1.5 w-1.5">
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              <time dateTime={frontmatter.date}>
                {formatDate(frontmatter.date)}
              </time>
              <span aria-hidden="true">·</span>
              <span>{t("minutes", { count: readingMinutes })}</span>
              <ViewCounter slug={slug} />
            </p>
            <ArticleTitle title={frontmatter.title} />
            {frontmatter.description && (
              <p
                {...ARTICLE_LEAD}
                className="mt-6 text-[17px] leading-[1.7] text-muted-foreground sm:text-lg"
              >
                {frontmatter.description}
              </p>
            )}
            <KeyPoints items={frontmatter.tldr} />
            <ArticleOutline
              toc={toc}
              activeId={activeId}
              onItemClick={scrollToHeading}
            />
          </header>
          {frontmatter.image && (
            <div
              data-ap-cover=""
              className="cine-glass mt-8 overflow-hidden !rounded-2xl p-0 sm:mt-10"
            >
              <Image
                src={frontmatter.image}
                alt={frontmatter.title}
                width={1600}
                height={900}
                className="h-auto w-full"
                sizes="(min-width: 768px) 42rem, 100vw"
                priority
              />
            </div>
          )}
          <article data-ap-body="" className="mdx-body mt-9 sm:mt-12">
            {children}
          </article>
        </div>
        <ShareRow title={frontmatter.title} />
        <AdjacentPosts previous={previous} next={next} />
        <Comments slug={slug} />
      </div>
    </Atmosphere>
  );
}

function scrollToHeading(id: string) {
  const element = document.getElementById(id);
  if (!element) return;

  const top =
    element.getBoundingClientRect().top + window.scrollY - HEADING_OFFSET_PX;
  window.scrollTo({
    top,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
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
