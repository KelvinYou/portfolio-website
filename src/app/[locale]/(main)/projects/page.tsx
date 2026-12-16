import { domainPath, personalInfo, projects } from "@/constants";
import { getPostTitles } from "@/lib/mdx";
import { ogImageFor } from "@/lib/og";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProjectReel } from "@/components/projects/project-reel";
import { ProjectsLedger } from "./projects-ledger";
import { ProjectsPageHeader } from "./projects-page-header";
import { Atmosphere } from "@/components/cinematic/atmosphere";
import {
  JsonLd,
  PERSON_ID,
  WEBSITE_ID,
  alternatesFor,
  localizedUrl,
} from "@/lib/seo";

const projectsOgImage = ogImageFor({
  title: "Projects",
  kicker: `${projects.length} projects`,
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
        numberOfItems: projects.length,
        itemListElement: projects.map((project, i) => ({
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
    <div className="min-h-screen overflow-x-clip bg-background pb-24 pt-14 text-foreground">
      <JsonLd graph={projectsJsonLd(locale)} />
      <Atmosphere>
        <ProjectReel />
        <div className="container mx-auto px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-6xl">
            <ProjectsPageHeader />
            <ProjectsLedger projects={projects} postTitles={getPostTitles()} />
          </div>
        </div>
      </Atmosphere>
    </div>
  );
}
