"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PostIndexEntry } from "@/lib/mdx";
import { isNote, topicOf } from "@/lib/blog-topic";
import { formatMonthDay } from "@/lib/utils";

export interface WritingRowProps {
  post: PostIndexEntry;
}

export const WritingRow = React.memo(function WritingRow({
  post,
}: WritingRowProps) {
  const t = useTranslations("blog");
  return (
    <li className="border-b border-border last:border-0">
      <Link
        href={`/blog/${post.slug}`}
        className="group block py-6 focus-visible:rounded-sm"
      >
        <p className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <time dateTime={post.date}>{formatMonthDay(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{t("minutes", { count: post.readingMinutes })}</span>
          <span aria-hidden="true">·</span>
          <span className="text-primary-ink">{topicOf(post)}</span>
          {/* Notes only appear among essays in search or topic results. */}
          {isNote(post) && (
            <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {t("note_label")}
            </span>
          )}
        </p>
        <h3 className="font-heading text-xl font-semibold leading-snug tracking-[-0.015em] text-foreground group-hover:text-primary-ink sm:text-[1.375rem]">
          {post.title}
        </h3>
        {post.description && (
          <p className="mt-2 line-clamp-2 max-w-[44rem] text-base leading-relaxed text-muted-foreground">
            {post.description}
          </p>
        )}
      </Link>
    </li>
  );
});
