import { domainPath, listedProjects, personalInfo } from "@/constants";
import { getPostTitles } from "@/lib/mdx";
import { ogImageFor } from "@/lib/og";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { READING_CONTAINER } from "@/components/layout/reading-grid";
import { ReadingLayout } from "@/components/layout/reading-layout";
import { ProjectsLedger } from "./projects-ledger";
import { ProjectsPageHeader } from "./projects-page-header";
import {
  JsonLd,
  PERSON_ID,
  WEBSITE_ID,
  alternatesFor,
  localizedUrl,
} from "@/lib/seo";

const projectsOgImage = ogImageFor({
  title: "Projects",
  kicker: `${listedProjects.length} projects`,
  caption:
    "LLM agent systems, payments products and coursework, with what each one shipped.",
});

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = t("projects_title");
  const description = t("projects_description");
  return {
    title,
    description,
    keywords: [
      "projects",
      "Kelvin You",
      "software engineer",
      "portfolio",
      "web development",
      "mobile development",
    ],
    authors: [{ name: personalInfo.name, url: domainPath }],
    creator: personalInfo.name,
    openGraph: {
      title,
      description,
      url: localizedUrl("/projects", locale),
      siteName: `${personalInfo.name}'s Projects`,
      images: [
        { url: projectsOgImage, width: 1200, height: 630, alt: "Projects" },
      ],
      type: "website",
    },
    twitter: {
      title,
      description,
      images: [projectsOgImage],
      card: "summary_large_image",
      creator: personalInfo.name,
    },
    alternates: alternatesFor("/projects", locale),
  };
}

/** Each project as a creative work by the site's Person. */
function projectsJsonLd(locale: string) {
  const url = localizedUrl("/projects", locale);
  return [
    {
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: `${personalInfo.name} | Projects`,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ID },
      author: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: listedProjects.length,
        itemListElement: listedProjects.map((project, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: project.title,
            description: project.claim,
            dateCreated: String(project.year),
            keywords: project.techStacks.join(", "),
            author: { "@id": PERSON_ID },
            ...(project.links?.repo && { codeRepository: project.links.repo }),
            ...((project.links?.demo ?? project.links?.repo) && {
              url: project.links?.demo ?? project.links?.repo,
            }),
          },
        })),
      },
    },
  ];
}

export default async function ProjectsPage(props: PageProps) {
  const { locale } = await props.params;
  return (
    <ReadingLayout>
      <JsonLd graph={projectsJsonLd(locale)} />
      <div className={`${READING_CONTAINER} pb-20 pt-24 sm:pb-28 sm:pt-28`}>
        <ProjectsPageHeader />
        <ProjectsLedger
          projects={listedProjects}
          postTitles={getPostTitles()}
        />
      </div>
    </ReadingLayout>
  );
}
