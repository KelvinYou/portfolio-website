"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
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
      <h2
        id="start-here-heading"
        className="mb-3 font-sans text-sm font-medium text-muted-foreground"
      >
        {t("start_here")}
      </h2>
      <ul className="divide-y divide-border/60 rounded-xl border border-border bg-card/40">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex flex-col gap-1.5 px-4 py-4 focus-visible:rounded-xl sm:grid sm:grid-cols-[10rem_1fr] sm:items-baseline sm:gap-5 sm:px-5"
            >
              <span className="text-xs font-medium text-muted-foreground">
                {post.topic ?? post.tags[0]}
              </span>
              <span>
                <span className="font-sans text-base font-semibold leading-snug tracking-[-0.01em] text-foreground underline decoration-transparent underline-offset-4 group-hover:decoration-foreground/40 sm:text-[17px]">
                  {post.title}
                </span>
                <span className="ml-2 whitespace-nowrap text-xs text-muted-foreground">
                  {t("minutes", { count: post.readingMinutes })}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
