import fs from "fs";
import matter from "gray-matter";
import path from "path";
import { measureReading } from "./blog-content";

// Define the blog post type
export type Post = {
  slug: string;
  frontmatter: {
    title: string;
    date: string;
    description: string;
    /**
     * Search-only overrides for `<title>` and the meta description, for when
     * the on-page title or summary runs past what a result snippet shows
     * (~60 and 160 characters). The page itself keeps `title`/`description`.
     */
    seoTitle?: string;
    seoDescription?: string;
    tags: string[];
    image?: string;
    author: string;
    draft?: boolean;
    /** Listed in the index's "Start here" block. */
    featured?: boolean;
    /**
     * The post's one topic, from the fixed set in `docs/blog.md`. It drives the
     * index filter; `tags` stay as search and SEO keywords.
     */
    topic?: string;
    /** `"note"`: a short incident write-up, collapsed on the index by default. */
    format?: "note";
    /**
     * Up to three "Key points" shown under the description. Taken from the
     * post's own closing takeaways — never a claim the body does not make.
     */
    tldr?: string[];
  };
  /**
   * Raw markdown. There is no `serializedContent` any more: compilation moved
   * to `next-mdx-remote/rsc` at render time, so the loader no longer produces a
   * compiled bundle for every post and no compiled bundle crosses to the client.
   */
  content: string;
};

const postsDirectory = path.join(process.cwd(), "src/content/blog");

// Drafts stay on disk and stay reviewable via `npm run dev`, but must not be
// reachable in production — filtering the listings is not enough, since the
// slug is guessable and the route renders unknown params on demand.
export const isDraft = (data: { draft?: boolean }) => data.draft === true;

// Dev renders drafts so they can be reviewed; anywhere else they 404.
export const draftsVisible = process.env.NODE_ENV !== "production";

/** Most key points a post may show; extras are dropped with a warning. */
export const TLDR_MAX = 3;

function readTldr(value: unknown, slug: string): string[] | undefined {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) {
    console.warn(`[mdx] ${slug}: \`tldr\` must be a list of strings`);
    return undefined;
  }
  const items = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  if (items.length > TLDR_MAX) {
    console.warn(
      `[mdx] ${slug}: \`tldr\` has ${items.length} items; showing ${TLDR_MAX}`,
    );
  }
  return items.length ? items.slice(0, TLDR_MAX) : undefined;
}

/** One normaliser for every loader, so a new field can't reach one path only. */
function toFrontmatter(
  data: Record<string, unknown>,
  slug: string,
): Post["frontmatter"] {
  const topic = typeof data.topic === "string" ? data.topic.trim() : "";
  return {
    title: (data.title as string) || "Untitled",
    date: (data.date as string) || new Date().toISOString(),
    description: (data.description as string) || "",
    seoTitle: typeof data.seoTitle === "string" ? data.seoTitle : undefined,
    seoDescription:
      typeof data.seoDescription === "string" ? data.seoDescription : undefined,
    tags: (data.tags as string[]) || [],
    image: data.image as string | undefined,
    author: (data.author as string) || "Anonymous",
    draft: data.draft === true,
    featured: data.featured === true,
    topic: topic || undefined,
    format: data.format === "note" ? "note" : undefined,
    tldr: readTldr(data.tldr, slug),
  };
}

export function getPostSlugs() {
  try {
    // Create directory if it doesn't exist
    if (!fs.existsSync(postsDirectory)) {
      fs.mkdirSync(postsDirectory, { recursive: true });
      return [];
    }
    return fs
      .readdirSync(postsDirectory)
      .filter((file) => file.endsWith(".mdx"));
  } catch (error) {
    console.error("Error reading blog directory:", error);
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<Post> {
  try {
    const realSlug = slug.replace(/\.mdx$/, "");
    const fullPath = path.join(postsDirectory, `${realSlug}.mdx`);

    if (!fs.existsSync(fullPath)) {
      throw new Error(`Post not found: ${realSlug}`);
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      slug: realSlug,
      frontmatter: toFrontmatter(data, realSlug),
      content,
    };
  } catch (error) {
    console.error(`Error getting post ${slug}:`, error);
    throw error;
  }
}

export type PostMeta = {
  slug: string;
  frontmatter: Post["frontmatter"];
};

/**
 * What the listing needs and nothing more. The listing used to receive
 * `Post[]` — every post's raw markdown plus its compiled MDX — so that a
 * client component could count words and search bodies. That shipped the
 * entire blog to the browser to render none of it. Reading length is measured
 * here instead, and search runs over title/description/tags.
 */
export type PostIndexEntry = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  featured: boolean;
  topic?: string;
  format?: "note";
  readingMinutes: number;
  /** Length in Latin-word equivalents, for sizing one post against another. */
  readingUnits: number;
};

export function getPostIndex(): PostIndexEntry[] {
  return getAllPostsMeta().map(({ slug, frontmatter }) => {
    const fullPath = path.join(postsDirectory, `${slug}.mdx`);
    const { content } = matter(fs.readFileSync(fullPath, "utf8"));
    const { minutes, units } = measureReading(content);

    return {
      slug,
      title: frontmatter.title,
      date: frontmatter.date,
      description: frontmatter.description,
      tags: frontmatter.tags,
      featured: frontmatter.featured === true,
      ...(frontmatter.topic && { topic: frontmatter.topic }),
      ...(frontmatter.format && { format: frontmatter.format }),
      readingMinutes: minutes,
      readingUnits: units,
    };
  });
}

export type AdjacentPosts = {
  /** The post published before this one — further back in the archive. */
  previous: PostMeta | null;
  /** The post published after this one. */
  next: PostMeta | null;
};

/**
 * Neighbours in publication order. `getAllPostsMeta` is newest-first, so the
 * older post sits at the higher index.
 */
export function getAdjacentPosts(slug: string): AdjacentPosts {
  const posts = getAllPostsMeta();
  const i = posts.findIndex((post) => post.slug === slug);

  if (i === -1) return { previous: null, next: null };

  return {
    previous: posts[i + 1] ?? null,
    next: posts[i - 1] ?? null,
  };
}

/**
 * Slug to title, for the `blogSlugs` links hanging off roles and projects.
 *
 * Those links used to render the raw `/slug` path, on the argument that reading
 * a title client-side would cost a request. It doesn't: every surface rendering
 * them sits under a server page that can read frontmatter for free and hand the
 * map down. A path is only legible when the slug happens to be a sentence, and
 * half of them aren't.
 */
export function getPostTitles(): Record<string, string> {
  return Object.fromEntries(
    getAllPostsMeta().map(({ slug, frontmatter }) => [slug, frontmatter.title]),
  );
}

export function getAllPostsMeta(): PostMeta[] {
  try {
    const slugs = getPostSlugs();
    if (slugs.length === 0) return [];

    return slugs
      .map((file) => {
        const realSlug = file.replace(/\.mdx$/, "");
        const fullPath = path.join(postsDirectory, file);
        const fileContents = fs.readFileSync(fullPath, "utf8");
        const { data } = matter(fileContents);

        return {
          slug: realSlug,
          frontmatter: toFrontmatter(data, realSlug),
        };
      })
      .filter(({ frontmatter }) => !frontmatter.draft)
      .sort(
        (a, b) =>
          new Date(b.frontmatter.date).getTime() -
          new Date(a.frontmatter.date).getTime(),
      );
  } catch (error) {
    console.error("Error getting all posts meta:", error);
    return [];
  }
}

/**
 * `getAllPosts` is gone. Every caller wanted metadata — slugs for
 * `generateStaticParams`, titles for the related-links API, dates for the
 * listing — and got every post's body read and compiled to obtain it. Use
 * `getAllPostsMeta`, `getPostIndex`, or `getPostSlugs` instead.
 */
