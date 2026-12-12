"use client";

import { useTranslations } from "next-intl";
import { CinematicPageHeader } from "@/components/cinematic/page-header";
import { topicOf } from "@/lib/blog-topic";
import type { PostIndexEntry } from "@/lib/mdx";

export function BlogPageHeader({ posts }: { posts: PostIndexEntry[] }) {
  const t = useTranslations("blog");
  const topics = new Set(posts.map(topicOf)).size;
  const minutes = posts.reduce((sum, post) => sum + post.readingMinutes, 0);

  return (
    <CinematicPageHeader
      eyebrow={t("eyebrow")}
      title={t("title")}
      watermark="Notes"
      className="md:mb-16"
      stats={[
        [String(posts.length), t("stat_posts")],
        [String(topics), t("stat_topics")],
        [minutes.toLocaleString("en"), t("stat_minutes")],
      ]}
    >
      <p>{t("intro")}</p>
    </CinematicPageHeader>
  );
}
