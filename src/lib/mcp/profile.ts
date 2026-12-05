import {
  domainPath,
  experiences,
  personalInfo,
  projects,
  skillGaps,
  skillList,
  socialLinks,
} from "@/constants/data";
import { getAllPostsMeta } from "@/lib/mdx";
import type { SkillLayer } from "@/types";

/**
 * Read-only views of the portfolio's own data for the MCP server. Every field
 * comes from `constants/data.ts` or blog frontmatter — nothing is written here.
 * The phone number is deliberately never returned.
 */

const MAX_RESULTS = 20;

export function getProfile() {
  const { name, title, lead, summary, contact } = personalInfo;
  return {
    name,
    title,
    lead,
    summary,
    location: contact.location,
    links: {
      website: domainPath,
      github: contact.github,
      linkedin: contact.linkedin,
      email: contact.email,
    },
    social: socialLinks.map(({ label, href }) => ({ label, href })),
  };
}

export function listProjects() {
  return projects.map((p) => ({
    id: p.id,
    title: p.title,
    kind: p.kind,
    year: p.year,
    access: p.access,
    claim: p.claim,
  }));
}

export function getProject(id: string) {
  const p = projects.find((x) => x.id === id);
  if (!p) return null;
  const posts = new Map(getAllPostsMeta().map((m) => [m.slug, m]));
  return {
    id: p.id,
    title: p.title,
    kind: p.kind,
    year: p.year,
    access: p.access,
    claim: p.claim,
    outcome: p.outcome ?? [],
    links: p.links ?? {},
    techStacks: p.techStacks,
    writeUps: (p.blogSlugs ?? []).flatMap((slug) => {
      const m = posts.get(slug);
      return m
        ? [{ slug, title: m.frontmatter.title, url: postUrl(slug) }]
        : [];
    }),
  };
}

export function listRoles() {
  return experiences.map((e) => ({
    id: e.id,
    title: e.title,
    company: e.company,
    type: e.type,
    startDate: e.startDate,
    endDate: e.endDate ?? null,
  }));
}

export function getRole(id: string) {
  const e = experiences.find((x) => x.id === id);
  if (!e) return null;
  return {
    id: e.id,
    title: e.title,
    company: e.company,
    location: e.location,
    type: e.type,
    startDate: e.startDate,
    endDate: e.endDate ?? null,
    description: e.description,
    responsibilities: e.responsibilities,
    skills: e.skills,
    projects: (e.projects ?? []).map((p) => ({
      title: p.title,
      description: p.description,
      techStacks: p.techStacks,
    })),
  };
}

export function getSkills(layer?: SkillLayer) {
  const rows = skillList.filter((s) => !layer || s.layer === layer);
  return {
    depthLegend: {
      shipped: "ran in production with real users",
      built: "runs in a personal project with a public repo, no paying users",
      coursework: "university capstone or assignment, no production hours",
      gap: "studied, never shipped",
    },
    skills: rows.map(({ name, layer: l, depth }) => ({
      name,
      layer: l,
      depth,
    })),
    // Gaps are reported, not hidden: the honest tier is what makes "shipped" believable.
    gaps: layer ? [] : skillGaps,
  };
}

export const postUrl = (slug: string) => `${domainPath}/blog/${slug}`;

export function listPosts(opts: { tag?: string; limit?: number } = {}) {
  const limit = Math.min(Math.max(opts.limit ?? 10, 1), MAX_RESULTS);
  const tag = opts.tag?.trim().toLowerCase();
  return getAllPostsMeta()
    .filter(
      (p) => !tag || p.frontmatter.tags.some((t) => t.toLowerCase() === tag),
    )
    .slice(0, limit)
    .map(({ slug, frontmatter: f }) => ({
      slug,
      title: f.title,
      date: f.date,
      description: f.description,
      tags: f.tags,
      url: postUrl(slug),
    }));
}

export type SearchHit = {
  kind: "project" | "role" | "post" | "skill";
  id: string;
  title: string;
  snippet: string;
};

/** Case-insensitive keyword match over titles, claims, bullets and post descriptions. */
export function searchProfile(query: string, limit = 8): SearchHit[] {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 1);
  if (words.length === 0) return [];
  const score = (text: string) => {
    const t = text.toLowerCase();
    return words.filter((w) => t.includes(w)).length;
  };
  const scored: (SearchHit & { score: number })[] = [];

  for (const p of projects) {
    const text = [p.title, p.claim, ...p.techStacks].join(" ");
    scored.push({
      kind: "project",
      id: p.id,
      title: p.title,
      snippet: p.claim,
      score: score(text),
    });
  }
  for (const e of experiences) {
    const text = [
      e.company,
      e.title,
      e.description,
      ...e.responsibilities,
      ...e.skills,
    ].join(" ");
    scored.push({
      kind: "role",
      id: e.id,
      title: `${e.title}, ${e.company}`,
      snippet: e.description,
      score: score(text),
    });
  }
  for (const p of getAllPostsMeta()) {
    const f = p.frontmatter;
    const text = [f.title, f.description, ...f.tags].join(" ");
    scored.push({
      kind: "post",
      id: p.slug,
      title: f.title,
      snippet: f.description,
      score: score(text),
    });
  }
  for (const s of skillList) {
    scored.push({
      kind: "skill",
      id: s.name,
      title: s.name,
      snippet: `${s.layer} layer, depth: ${s.depth}`,
      score: score(s.name),
    });
  }
  return scored
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(Math.max(limit, 1), MAX_RESULTS))
    .map(
      (h): SearchHit => ({
        kind: h.kind,
        id: h.id,
        title: h.title,
        snippet: h.snippet,
      }),
    );
}
