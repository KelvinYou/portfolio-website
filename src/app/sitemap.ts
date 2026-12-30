import { MetadataRoute } from "next";
import { architectureDesigns, domainPath } from "@/constants";
import { languageAlternates, localizedUrl } from "@/lib/seo";
import { getAllPostsMeta } from "@/lib/mdx";
import dayjs from "dayjs";

function alternates(path: string) {
  return { languages: languageAlternates(path) };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = dayjs().toISOString();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${domainPath}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: alternates(""),
    },
    {
      url: `${domainPath}/projects`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: alternates("/projects"),
    },
    {
      url: `${domainPath}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: alternates("/blog"),
    },
    {
      // No `alternates`: /resume is a single PDF with no localized variants,
      // so advertising /zh/resume would point crawlers at a 404.
      url: `${domainPath}/resume`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const posts = getAllPostsMeta();
  const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${domainPath}/blog/${post.slug}`,
    lastModified: dayjs(post.frontmatter.date).toISOString(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
    // No `alternates`: posts are English only, and /zh and /ms copies
    // canonicalize to the English URL.
  }));

  // Written in English and Chinese; /ms shows the English text.
  const architecturePages: MetadataRoute.Sitemap = architectureDesigns.map(
    (design) => ({
      url: `${domainPath}/architecture/${design.slug}`,
      lastModified: dayjs(design.updated).toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.9,
      alternates: {
        languages: {
          en: localizedUrl(`/architecture/${design.slug}`, "en"),
          zh: localizedUrl(`/architecture/${design.slug}`, "zh"),
        },
      },
    }),
  );

  return [...staticPages, ...architecturePages, ...blogPages];
}
