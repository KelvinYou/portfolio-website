"use client";

import { ArticleShell } from "@/components/article/article-shell";
import { AdjacentPosts } from "@/components/blog/adjacent-posts";
import { Comments } from "@/components/blog/comments";
import { ShareRow } from "@/components/blog/share-row";
import { ViewCounter } from "@/components/blog/view-counter";
import type { TocEntry } from "@/lib/blog-content";
import type { Post, PostMeta } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { KeyPoints } from "./key-points";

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
  return (
    <ArticleShell
      title={frontmatter.title}
      description={frontmatter.description}
      backHref="/blog"
      backLabel={t("back")}
      toc={toc}
      meta={
        <>
          <time dateTime={frontmatter.date}>
            {formatDate(frontmatter.date)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{t("minutes", { count: readingMinutes })}</span>
          <ViewCounter slug={slug} />
        </>
      }
      summary={<KeyPoints items={frontmatter.tldr} />}
      cover={
        frontmatter.image && (
          <div className="cine-glass mt-8 overflow-hidden !rounded-2xl p-0 sm:mt-10">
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
        )
      }
      footer={
        <>
          <ShareRow title={frontmatter.title} />
          <AdjacentPosts previous={previous} next={next} />
          <Comments slug={slug} />
        </>
      }
    >
      {children}
    </ArticleShell>
  );
}
