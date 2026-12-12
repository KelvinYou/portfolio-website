import type { PostIndexEntry } from "@/lib/mdx";

/** The post's topic for filtering and labels; older posts fall back to a tag. */
export function topicOf(post: Pick<PostIndexEntry, "topic" | "tags">): string {
  return post.topic ?? post.tags[0] ?? "";
}

export function isNote(post: Pick<PostIndexEntry, "format">): boolean {
  return post.format === "note";
}
