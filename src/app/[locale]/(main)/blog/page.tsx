import { domainPath, personalInfo } from "@/constants";
import { getPostIndex, type PostIndexEntry } from "@/lib/mdx";
import { ogImageFor } from "@/lib/og";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BlogClient } from "./blog-client";
import { READING_CONTAINER } from "@/components/layout/reading-grid";
import {
  JsonLd,
  PERSON_ID,
  WEBSITE_ID,
  alternatesFor,
  localizedUrl,
} from "@/lib/seo";

const blogOgImage = ogImageFor({
  title: "Notes",
  kicker: `${getPostIndex().length} notes`,
  caption: "Notes on software, payments, and the decisions behind them.",
});

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = t("blog_title");
  const description = t("blog_description");
  return {
    title,
    description,
    keywords: [
      "blog",
      "technology",
      "programming",
      "development",
      "ideas",
      "thoughts",
      "Kelvin You",
      "tech blog",
      "coding",
      "software engineering",
    ],
    authors: [{ name: personalInfo.name, url: domainPath }],
    creator: personalInfo.name,
    openGraph: {
      title,
      description,
      url: localizedUrl("/blog", locale),
      siteName: `${personalInfo.name}'s Blog`,
      images: [{ url: blogOgImage, width: 1200, height: 630, alt: "Blog" }],
      type: "article",
    },
    twitter: {
      title,
      description,
      images: [blogOgImage],
      card: "summary_large_image",
      creator: personalInfo.name,
    },
    alternates: alternatesFor("/blog", locale),
  };
}

/** The archive as a schema.org Blog whose posts link to their own pages. */
function blogJsonLd(posts: PostIndexEntry[], locale: string) {
  const url = localizedUrl("/blog", locale);
  return [
    {
      "@type": "Blog",
      "@id": `${url}#blog`,
      url,
      name: `${personalInfo.name}'s Blog`,
      description:
        "Notes on software, payments, and the decisions behind them.",
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      author: { "@id": PERSON_ID },
      blogPost: posts.map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url: localizedUrl(`/blog/${post.slug}`),
        datePublished: post.date,
        keywords: post.tags.join(", "),
        author: { "@id": PERSON_ID },
      })),
    },
  ];
}

export default async function BlogPage(props: PageProps) {
  const { locale } = await props.params;
  // Metadata plus a measured reading length per post — not the post bodies.
  const posts = getPostIndex();

  return (
    <div className={`${READING_CONTAINER} pb-20 pt-24 sm:pb-28 sm:pt-28`}>
      <JsonLd graph={blogJsonLd(posts, locale)} />
      <BlogClient posts={posts} />
    </div>
  );
}
