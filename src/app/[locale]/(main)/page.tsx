import { HomeExperience } from "@/components/home/home-experience";
import { HomeNotes } from "@/components/home/home-notes";
import { HomeProjects } from "@/components/home/home-projects";
import { HomeSidebar } from "@/components/home/home-sidebar";
import { READING_CONTAINER } from "@/components/layout/reading-grid";
import { getPostIndex } from "@/lib/mdx";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { personalInfo } from "@/constants";
import { siteOgImage } from "@/lib/og";
import {
  JsonLd,
  PERSON_ID,
  alternatesFor,
  localizedUrl,
  personJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const tHero = await getTranslations({ locale, namespace: "hero" });
  // Name and role, not "Name | Portfolio": a brand-only title says nothing a
  // search result can match. The description is the hero's lead in the
  // reader's language; the layout's English one served /zh and /ms too.
  const title = t("home_title");
  const description = `${t("home_place", { name: personalInfo.name })} ${tHero("lead", { lead: personalInfo.lead })}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: localizedUrl("", locale),
      siteName: `${personalInfo.name}'s Portfolio`,
      images: [siteOgImage],
      type: "website",
    },
    twitter: {
      title,
      description,
      images: [siteOgImage.url],
      card: "summary_large_image",
      creator: personalInfo.name,
    },
    alternates: alternatesFor("", locale),
  };
}

export default async function Home(props: PageProps) {
  const { locale } = await props.params;
  // Frontmatter only exists on the server.
  const posts = getPostIndex();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Who this site is about, for search and answer engines. */}
      <JsonLd
        graph={[
          personJsonLd(),
          websiteJsonLd(),
          {
            "@type": "ProfilePage",
            url: localizedUrl("", locale),
            inLanguage: locale,
            mainEntity: { "@id": PERSON_ID },
          },
        ]}
      />
      <div
        className={`${READING_CONTAINER} grid gap-x-20 pt-24 lg:grid-cols-[20rem_minmax(0,1fr)] lg:pt-14 xl:grid-cols-[22rem_minmax(0,1fr)]`}
      >
        <HomeSidebar />
        <div className="mt-10 min-w-0 pb-16 lg:mt-0 lg:pt-12">
          <HomeExperience
            postTitles={Object.fromEntries(
              posts.map((post) => [post.slug, post.title]),
            )}
          />
          <HomeProjects />
          <HomeNotes posts={posts} />
        </div>
      </div>
    </div>
  );
}
