import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { designComponents } from "@/components/architecture/mdx-components";
import { ArticleShell } from "@/components/article/article-shell";
import { PostBody } from "@/components/mdx";
import { architectureDesigns, domainPath, personalInfo } from "@/constants";
import { extractToc, measureReading } from "@/lib/blog-content";
import { designLang, getDesignBody } from "@/lib/designs";
import { ogImageFor } from "@/lib/og";
import { JsonLd, PERSON_ID, localizedUrl } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-static";

export function generateStaticParams() {
  return architectureDesigns.map(({ slug }) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string; locale: string }> };

/** Title and lead come from the homepage card's text, in the body's language. */
async function loadDesign({ params }: PageProps) {
  const { slug, locale } = await params;
  const design = architectureDesigns.find((item) => item.slug === slug);
  if (!design) notFound();
  const lang = designLang(locale);
  const t = await getTranslations({ locale: lang, namespace: "architecture" });
  return {
    design,
    lang,
    locale,
    title: t(`designs.${slug}.title`),
    lead: t(`designs.${slug}.decision`),
  };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { design, lang, title, lead } = await loadDesign(props);
  const path = `/architecture/${design.slug}`;
  const description = lang === "en" ? design.description : lead;
  const url = localizedUrl(path, lang);
  const image = ogImageFor({ title: design.title, kicker: "Reference design" });
  return {
    title,
    description,
    authors: [{ name: personalInfo.name, url: domainPath }],
    creator: personalInfo.name,
    openGraph: {
      title,
      description,
      url,
      type: "article",
      siteName: `${personalInfo.name}'s Portfolio`,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      creator: personalInfo.name,
    },
    // Written in English and Chinese; /ms shows the English text.
    alternates: {
      canonical: url,
      languages: {
        en: localizedUrl(path, "en"),
        zh: localizedUrl(path, "zh"),
        "x-default": localizedUrl(path, "en"),
      },
    },
  };
}

export default async function DesignPage(props: PageProps) {
  const { design, lang, locale, title, lead } = await loadDesign(props);
  const t = await getTranslations({ locale });
  const body = getDesignBody(design.slug, lang);
  const { minutes, units } = measureReading(body);
  const url = localizedUrl(`/architecture/${design.slug}`, lang);

  return (
    <>
      <JsonLd
        graph={[
          {
            "@type": "TechArticle",
            headline: title,
            description: lead,
            dateModified: design.updated,
            wordCount: units,
            inLanguage: lang,
            url,
            mainEntityOfPage: url,
            author: {
              "@id": PERSON_ID,
              "@type": "Person",
              name: personalInfo.name,
            },
          },
        ]}
      />
      <ArticleShell
        title={title}
        description={lead}
        backHref="/#architecture"
        backLabel={t("architecture.title")}
        toc={extractToc(body)}
        meta={
          <>
            <time dateTime={design.updated}>{formatDate(design.updated)}</time>
            <span aria-hidden="true">·</span>
            <span>{t("blog.minutes", { count: minutes })}</span>
            <span aria-hidden="true">·</span>
            <span>{t("architecture.reference")}</span>
          </>
        }
      >
        <div lang={lang}>
          <PostBody source={body} components={designComponents(lang)} />
        </div>
      </ArticleShell>
    </>
  );
}
