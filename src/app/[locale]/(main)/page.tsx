import { HeroSection } from "@/components/sections/hero-section";
import { ArchitectureSection } from "@/components/sections/architecture-section";
import { AboutSection } from "@/components/sections/about-section";
import { EducationsSection } from "@/components/sections/educations-section";
import { ExperiencesSection } from "@/components/sections/experiences-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ContactSection } from "@/components/sections/contact-section";
import { getPostTitles } from "@/lib/mdx";
import { Atmosphere } from "@/components/cinematic/atmosphere";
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
  // Read here rather than in the section: the section is a client component,
  // and the frontmatter only exists on the server.
  const postTitles = getPostTitles();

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
      <Atmosphere>
        <HeroSection />
        {/* Judgement first, then the proof: the designs lead, projects and paid
          work back them up, and the bug cases show how the lessons were learned. */}
        <ArchitectureSection />
        <ProjectsSection />
        <ExperiencesSection postTitles={postTitles} />
        <AboutSection postTitles={postTitles} />
        <SkillsSection />
        <EducationsSection />
        <ContactSection />
      </Atmosphere>
    </div>
  );
}
