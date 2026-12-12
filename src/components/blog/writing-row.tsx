"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PostIndexEntry } from "@/lib/mdx";
import { isNote, topicOf } from "@/lib/blog-topic";
import { formatMonthDay } from "@/lib/utils";
import { moveSpotlight } from "@/components/cinematic/atmosphere";

export interface WritingRowProps {
  post: PostIndexEntry;
}

export const WritingRow = React.memo(function WritingRow({
  post,
}: WritingRowProps) {
  const t = useTranslations("blog");
  return (
    <li className="border-b border-border/60 last:border-0">
      <Link
        href={`/blog/${post.slug}`}
        onPointerMove={moveSpotlight}
        className="cine-row cine-spotlight group -mx-4 block px-4 py-7 focus-visible:rounded-sm sm:-mx-6 sm:px-6 sm:py-8"
      >
        <p className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground sm:text-sm">
          <time dateTime={post.date}>{formatMonthDay(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{t("minutes", { count: post.readingMinutes })}</span>
          <span aria-hidden="true">·</span>
          <span className="text-primary-ink">{topicOf(post)}</span>
          {/* Notes only appear among essays in search or topic results. */}
          {isNote(post) && (
            <span className="rounded-full border border-[var(--glass-border)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t("note_label")}
            </span>
          )}
        </p>
        <h3 className="max-w-[38ch] font-heading text-xl font-semibold leading-[1.35] tracking-[-0.025em] text-foreground transition-colors duration-300 group-hover:text-primary-ink sm:text-2xl">
          {post.title}
        </h3>
        {post.description && (
          <p className="mt-2.5 line-clamp-2 max-w-[64ch] text-[15px] leading-[1.7] text-muted-foreground">
            {post.description}
          </p>
        )}
      </Link>
    </li>
  );
});
