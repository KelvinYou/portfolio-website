// Server Component
import { domainPath, personalInfo } from "@/constants";
import { PostBody } from "@/components/mdx";
import { extractToc, measureReading } from "@/lib/blog-content";
import {
  draftsVisible,
  getAdjacentPosts,
  getPostBySlug,
  getPostSlugs,
  type Post,
} from "@/lib/mdx";
import { ogImageFor, siteOgImage } from "@/lib/og";
import { PERSON_ID, englishOnlyAlternatesFor, localizedUrl } from "@/lib/seo";
import { notFound } from "next/navigation";
import { BlogPostClient } from "./client";

// Posts are MDX files in this repository, so a rendered page can only change
// when the bundle changes. The `revalidate = 3600` that used to sit here re-ran
// all 36 pages every hour and could not produce different output — the content
// it would re-read is the same content the build already read.
export const dynamic = "force-static";

export async function generateStaticParams() {
  try {
    // Slugs come from the filenames. This used to call `getAllPosts()`, which
    // compiles every post's MDX just to read the `slug` field off each result.
    return getPostSlugs().map((file) => ({ slug: file.replace(/\.mdx$/, "") }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

function withSuffix(title: string, suffix: string, max: number) {
  return title.length + suffix.length > max ? title : `${title}${suffix}`;
}

type PageProps = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata(props: PageProps) {
  const params = await props.params;

  try {
    const post = await getPostBySlug(params.slug);

    // Absolute, because crawlers resolve og:image without a document base.
    const ogImageUrl = ogImageFor({
      title: post.frontmatter.title,
      date: post.frontmatter.date,
      tags: post.frontmatter.tags,
      topic: post.frontmatter.topic,
    });

    const basicInfo = {
      // Snippets cut titles at ~60 characters; drop the suffix before the
      // post's own words get cut.
      title: withSuffix(
        post.frontmatter.seoTitle ?? post.frontmatter.title,
        " | Blog",
        60,
      ),
      description:
        post.frontmatter.seoDescription ?? post.frontmatter.description,
      keywords: `blog, ${post.frontmatter.tags?.join(", ")}`,
      images: [post.frontmatter?.image ?? ogImageUrl],
    };

    return {
      title: basicInfo.title,
      description: basicInfo.description,
      keywords: basicInfo.keywords,
      authors: [{ name: personalInfo.name, url: domainPath }],
      creator: personalInfo.name,
      openGraph: {
        title: basicInfo.title,
        description: basicInfo.description,
        siteName: `${personalInfo.name}'s Blog`,
        images: basicInfo.images.map((image) => ({
          url: image,
          width: 1200,
          height: 630,
          alt: basicInfo.title,
        })),
        type: "article",
        url: localizedUrl(`/blog/${params.slug}`),
        article: {
          publishedTime: post.frontmatter.date,
          authors: [domainPath],
          tags: post.frontmatter.tags,
        },
      },
      twitter: {
        card: "summary_large_image",
        title: basicInfo.title,
        description: basicInfo.description,
        images: basicInfo.images,
        creator: personalInfo.name,
      },
      // Its own canonical. Without one, every post inherited the home page's.
      // Always the English URL: posts are written in English only.
      alternates: englishOnlyAlternatesFor(`/blog/${params.slug}`),
    };
  } catch (error) {
    console.error("Error generating metadata:", error);

    const basicInfo = {
      title: "Blog Post Not Found | Kelvin You",
      description: "The requested blog post could not be found.",
    };

    return {
      title: basicInfo.title,
      description: basicInfo.description,
      openGraph: {
        title: basicInfo.title,
        description: basicInfo.description,
        url: `${domainPath}/blog/${params.slug}`,
        siteName: `${personalInfo.name}'s Blog`,
        images: [siteOgImage.url],
        type: "article",
      },
      twitter: {
        card: "summary_large_image",
        title: basicInfo.title,
        description: basicInfo.description,
        images: [siteOgImage.url],
        creator: personalInfo.name,
      },
    };
  }
}

export default async function BlogPostPage(props: PageProps) {
  const params = await props.params;

  let post: Post;
  try {
    post = await getPostBySlug(params.slug);
  } catch (error) {
    console.error("Error fetching blog post:", error);
    notFound();
  }

  // The slug is guessable and this route renders unknown params on demand, so
  // keeping drafts out of the listings does not keep them unpublished.
  if (post.frontmatter.draft && !draftsVisible) {
    notFound();
  }

  const { minutes, units } = measureReading(post.content);
  const { previous, next } = getAdjacentPosts(params.slug);

  // Outline and reading length are derived here rather than in the client:
  // the client used to re-scan the raw markdown with a regex that could not
  // tell a heading from a `#` comment inside a fenced code sample.
  // The English URL in every locale: it is the canonical one.
  const postUrl = localizedUrl(`/blog/${params.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.frontmatter.title,
    description: post.frontmatter.description,
    datePublished: post.frontmatter.date,
    dateModified: post.frontmatter.date,
    keywords: post.frontmatter.tags,
    wordCount: units,
    url: postUrl,
    inLanguage: "en",
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: personalInfo.name,
      url: domainPath,
    },
    publisher: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: personalInfo.name,
      url: domainPath,
    },
    isPartOf: { "@type": "Blog", "@id": `${localizedUrl("/blog")}#blog` },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    ...(post.frontmatter.image && {
      image: `${domainPath}${post.frontmatter.image}`,
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Values come from this repo's own frontmatter, not user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogPostClient
        // One summary per post: a body that opens with its own TL;DR wins.
        frontmatter={
          post.content.includes("**TL;DR**")
            ? { ...post.frontmatter, tldr: undefined }
            : post.frontmatter
        }
        slug={params.slug}
        toc={extractToc(post.content)}
        readingMinutes={minutes}
        previous={previous}
        next={next}
      >
        {/* Rendered here, in the server component, so the static HTML for this
            route actually contains the article. */}
        <PostBody source={post.content} />
      </BlogPostClient>
    </>
  );
}
