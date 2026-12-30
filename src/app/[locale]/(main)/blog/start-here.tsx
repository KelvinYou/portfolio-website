"use client";

import { useTranslations } from "next-intl";
import { ReadingBand } from "@/components/layout/reading-grid";
import { Link } from "@/i18n/navigation";
import { topicOf } from "@/lib/blog-topic";
import type { PostIndexEntry } from "@/lib/mdx";

/**
 * A short, hand-picked entry point above the archive (`featured: true` in
 * frontmatter). The archive below stays complete; these posts appear there too.
 */
export function StartHere({ posts }: { posts: PostIndexEntry[] }) {
  const t = useTranslations("blog");
  if (!posts.length) return null;
  // Not <section>: globals.css pads every section 4–5rem for the homepage.
  return (
    <div
      role="region"
      aria-labelledby="start-here-heading"
      className="mb-12 sm:mb-16"
    >
      <ReadingBand
        label={
          <h2
            id="start-here-heading"
            className="font-heading text-2xl font-semibold tracking-tight"
          >
            {t("start_here")}
          </h2>
        }
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 hover:border-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-sm text-primary-ink">
                  {topicOf(post)}
                </span>
                <span className="mb-4 mt-2 block font-heading text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {post.title}
                </span>
                <span className="mt-auto text-sm text-muted-foreground">
                  {t("minutes", { count: post.readingMinutes })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </ReadingBand>
    </div>
  );
}
