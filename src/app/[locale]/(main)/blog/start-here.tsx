"use client";

import { topicOf } from "@/lib/blog-topic";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { Link } from "@/i18n/navigation";
import type { PostIndexEntry } from "@/lib/mdx";

/**
 * A short, hand-picked entry point above the archive (`featured: true` in
 * frontmatter). The archive below stays complete; these posts appear there too.
 * Set as lit glass cards so the curated door reads differently from the list.
 */
export function StartHere({ posts }: { posts: PostIndexEntry[] }) {
  const t = useTranslations("blog");
  if (!posts.length) return null;
  // Not <section>: globals.css pads every section 4–5rem for the homepage.
  return (
    <div
      role="region"
      aria-labelledby="start-here-heading"
      className="mb-16 sm:mb-24"
    >
      <h2 id="start-here-heading" className="cine-eyebrow mb-6">
        <span className="text-primary-ink">★</span>
        <span>{t("start_here")}</span>
      </h2>
      <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2">
        {posts.map((post, i) => (
          <li key={post.slug} className={i === 0 ? "sm:col-span-2" : ""}>
            <Link
              href={`/blog/${post.slug}`}
              onPointerMove={moveSpotlight}
              className="cine-glass cine-spotlight group flex h-full flex-col justify-between gap-8 p-6 transition-transform duration-500 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-8"
            >
              <span className="flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.18em] text-subtle">
                <span>{topicOf(post)}</span>
                <ArrowUpRight
                  className="size-5 text-muted-foreground transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary-ink"
                  aria-hidden="true"
                />
              </span>
              <span>
                <span
                  className={
                    i === 0
                      ? "cine-title block max-w-[24ch] font-heading text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl"
                      : "block font-heading text-xl font-semibold leading-snug tracking-[-0.02em] text-foreground"
                  }
                >
                  {post.title}
                </span>
                <span className="mt-3 block font-mono text-xs text-muted-foreground">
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
