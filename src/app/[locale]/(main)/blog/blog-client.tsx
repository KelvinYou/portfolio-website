"use client";

import { useTranslations } from "next-intl";
import { Suspense, useMemo } from "react";
import { WritingRow } from "@/components/blog/writing-row";
import { ReadingBand } from "@/components/layout/reading-grid";
import { isNote, topicOf } from "@/lib/blog-topic";
import type { PostIndexEntry } from "@/lib/mdx";
import { BlogFilters, type Topic } from "./blog-filters";
import { BlogPageHeader } from "./blog-page-header";
import { DesignBand } from "./design-band";
import { IncidentNotes } from "./incident-notes";
import { StartHere } from "./start-here";
import { useBlogFilters } from "./use-blog-filters";

export interface BlogClientProps {
  posts: PostIndexEntry[];
}
export interface BlogIndexProps extends BlogClientProps {
  query: string;
  topic: string | null;
  onQueryChange: (value: string) => void;
  onTopicChange: (tag: string | null) => void;
  onClear: () => void;
}
function noop() {}

export function BlogClient({ posts }: BlogClientProps) {
  // The header sits outside the Suspense boundary: the filtered index replaces
  // the server-rendered fallback after hydration, and a header inside it was
  // re-created then too, which re-fired LCP at ~5 s on mobile.
  return (
    <div>
      <BlogPageHeader />
      <Suspense
        fallback={
          <BlogIndex
            posts={posts}
            query=""
            topic={null}
            onQueryChange={noop}
            onTopicChange={noop}
            onClear={noop}
          />
        }
      >
        <FilteredBlogIndex posts={posts} />
      </Suspense>
    </div>
  );
}

function FilteredBlogIndex({ posts }: BlogClientProps) {
  const { query, setQuery, topic, setTopic, clear } = useBlogFilters();
  return (
    <BlogIndex
      posts={posts}
      query={query}
      topic={topic}
      onQueryChange={setQuery}
      onTopicChange={setTopic}
      onClear={clear}
    />
  );
}

function BlogIndex({
  posts,
  query,
  topic,
  onQueryChange,
  onTopicChange,
  onClear,
}: BlogIndexProps) {
  const t = useTranslations("blog");
  // One topic per post (frontmatter `topic`), not the tag cloud: 57 tags on
  // 33 posts made a filter that narrowed nothing.
  const topics = useMemo<Topic[]>(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      const label = topicOf(post);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts]
      .sort(([, a], [, b]) => b - a)
      .map(([tag, count]) => ({ tag, count }));
  }, [posts]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (post) =>
        // An old `?topic=<tag>` link still narrows by that tag.
        (!topic || topicOf(post) === topic || post.tags.includes(topic)) &&
        (!q ||
          [post.title, post.description, topicOf(post), ...post.tags]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
  }, [posts, query, topic]);
  const featured = useMemo(
    () => posts.filter((post) => post.featured),
    [posts],
  );
  // A search or topic is a request for specific results; the curated block
  // would only push them down.
  const browsing = !query.trim() && !topic;
  // Browsing shows essays by year and collapses the short notes beneath them;
  // a search or topic lists every match inline.
  const listed = useMemo(
    () => (browsing ? filtered.filter((post) => !isNote(post)) : filtered),
    [browsing, filtered],
  );
  const notes = useMemo(
    () => (browsing ? filtered.filter(isNote) : []),
    [browsing, filtered],
  );
  const years = useMemo(() => {
    const groups = new Map<number, PostIndexEntry[]>();
    for (const post of listed) {
      const year = new Date(post.date).getFullYear();
      groups.set(year, [...(groups.get(year) ?? []), post]);
    }
    return [...groups].sort(([a], [b]) => b - a);
  }, [listed]);

  return (
    <div>
      <BlogFilters
        query={query}
        onQueryChange={onQueryChange}
        topics={topics}
        activeTopic={topic}
        onTopicChange={onTopicChange}
        total={posts.length}
        matches={filtered.length}
      />
      {browsing && <DesignBand />}
      {browsing && <StartHere posts={featured} />}
      {filtered.length === 0 ? (
        <div className="py-12">
          <h2 className="font-sans text-xl font-semibold tracking-tight">
            {t("empty_title")}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("empty_body")}
          </p>
          <button
            type="button"
            onClick={onClear}
            className="mt-4 min-h-11 text-sm underline underline-offset-4"
          >
            {t("clear")}
          </button>
        </div>
      ) : (
        years.map(([year, entries]) => (
          <ReadingBand
            key={year}
            className="mb-12 sm:mb-16"
            label={
              <h2 className="flex items-baseline gap-3 font-heading text-2xl font-semibold tabular-nums tracking-tight xl:sticky xl:top-24">
                {year}
                <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">
                  {t("count", { count: entries.length })}
                </span>
              </h2>
            }
          >
            <ul className="-mt-6">
              {entries.map((post) => (
                <WritingRow key={post.slug} post={post} />
              ))}
            </ul>
          </ReadingBand>
        ))
      )}
      {notes.length > 0 && <IncidentNotes notes={notes} />}
    </div>
  );
}
