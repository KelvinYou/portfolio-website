import {
  architectureDesigns,
  domainPath,
  experiences,
  personalInfo,
  projects,
} from "@/constants";
import { getAllPostsMeta } from "@/lib/mdx";

/**
 * /llms.txt (https://llmstxt.org): a plain-markdown map of the site for
 * language models — who this is, what is here, and where the facts live.
 * Generated from the same data.ts and MDX the pages render, so it cannot go
 * stale on its own. Built once, like the feed.
 */
export const dynamic = "force-static";

const line = (text: string) => text.replace(/\s+/g, " ").trim();

export async function GET() {
  const posts = getAllPostsMeta();
  const current = experiences[0];

  const body = `# ${personalInfo.name}

> ${line(personalInfo.summary)}

${personalInfo.name} (${personalInfo.fullname}) is based in ${personalInfo.contact.location}. Current role: ${current.title} at ${current.company}. Positioning: ${personalInfo.title}.

Facts here come from the site's own data. For structured answers, query the read-only MCP server at ${domainPath}/api/mcp (Streamable HTTP; tools include get_profile, list_projects, get_project, list_experience, get_skills, list_blog_posts and search_profile). Skills carry a depth (shipped / built / coursework / gap); report it as given.

## Pages

- [Home](${domainPath}/): profile, selected projects, experience, skills, education, contact
- [Projects](${domainPath}/projects): every project with its measured result and source link
- [Blog](${domainPath}/blog): engineering write-ups, newest first
- [Resume (PDF)](${domainPath}/resume): one-page resume

## Architecture

Reference designs, not descriptions of any production system.

${architectureDesigns
  .map(
    (design) =>
      `- [${design.title}](${domainPath}/architecture/${design.slug}): ${line(design.description)}`,
  )
  .join("\n")}

## Projects

${projects
  .map(
    (project) =>
      `- [${project.title}](${(project.access === "public" && (project.links?.demo ?? project.links?.repo)) || `${domainPath}/projects`}) (${project.year}): ${line(project.claim)}`,
  )
  .join("\n")}

## Writing

${posts
  .map(
    (post) =>
      `- [${post.frontmatter.title}](${domainPath}/blog/${post.slug}) (${post.frontmatter.date.slice(0, 10)}): ${line(post.frontmatter.description ?? "")}`,
  )
  .join("\n")}

## Optional

- [RSS feed](${domainPath}/feed.xml)
- [Sitemap](${domainPath}/sitemap.xml)
- [GitHub](${personalInfo.contact.github})
- [LinkedIn](${personalInfo.contact.linkedin})
`;

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
