import { tool } from "ai";
import { z } from "zod";

import { experiences, projects, skillList } from "@/constants/data";
import {
  CONTACT_TOPICS,
  type AnswerData,
  type AnswerInput,
  type PostRef,
} from "@/lib/chat/card-types";
import { getAllPostsMeta } from "@/lib/mdx";
import type { SkillLayer } from "@/types";

/**
 * The chat's single tool. Every answer is one forced `answer` call: the model
 * writes `text` + `followUps` and picks record ids; `execute` copies every
 * visible fact from `data.ts` or blog frontmatter. Ids are enums built from the
 * same data, so a call cannot name a record that does not exist.
 *
 * Why one forced tool rather than one tool per card: in the 2026-11-29 eval,
 * Flash-Lite in single-step mode emitted card calls but no text and no
 * follow-ups in 12 of 15 answers, prompt rules notwithstanding. Forcing one
 * tool makes the words structurally required. See
 * docs/design/ai-chat-generative-ui.md §7.
 */

type NonEmpty = [string, ...string[]];

function nonEmpty(values: string[], what: string): NonEmpty {
  if (values.length === 0) throw new Error(`chat tools: no ${what} ids`);
  return values as NonEmpty;
}

const SKILL_LAYERS = [
  "interface",
  "server",
  "ai",
  "ops",
] as const satisfies readonly SkillLayer[];

const allPosts = getAllPostsMeta();
const postBySlug = new Map(allPosts.map((p) => [p.slug, p]));

export const PROJECT_IDS = nonEmpty(
  projects.map((p) => p.id),
  "project",
);
export const ROLE_IDS = nonEmpty(
  experiences.map((e) => e.id),
  "role",
);
export const POST_SLUGS = nonEmpty(
  allPosts.map((p) => p.slug),
  "post",
);

function postRefs(slugs: string[] | undefined, max = 2): PostRef[] {
  return (slugs ?? [])
    .map((slug) => postBySlug.get(slug))
    .filter((p) => p !== undefined)
    .slice(0, max)
    .map((p) => ({ slug: p.slug, title: p.frontmatter.title }));
}

const unique = <T>(xs: T[]) => [...new Set(xs)];

export function resolveAnswer(input: AnswerInput): AnswerData {
  return {
    text: input.text,
    followUps: input.followUps.slice(0, 2),
    projects: unique(input.projects).flatMap((id) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return [];
      return {
        id: p.id,
        title: p.title,
        kind: p.kind,
        year: p.year,
        claim: p.claim,
        outcome: p.outcome ?? [],
        links: p.links ?? {},
        access: p.access,
        posts: postRefs(p.blogSlugs),
      };
    }),
    roles: unique(input.roles).flatMap((id) => {
      const r = experiences.find((x) => x.id === id);
      if (!r) return [];
      return {
        id: r.id,
        title: r.title,
        company: r.company,
        companyUrl: r.companyUrl,
        type: r.type,
        startDate: r.startDate,
        endDate: r.endDate ?? null,
        description: r.description,
        highlights: r.responsibilities.slice(0, 3),
        posts: postRefs(r.blogSlugs),
      };
    }),
    posts: unique(input.posts)
      .slice(0, 3)
      .flatMap((slug) => {
        const p = postBySlug.get(slug);
        if (!p) return [];
        return {
          slug,
          title: p.frontmatter.title,
          date: p.frontmatter.date,
          description: p.frontmatter.description,
        };
      }),
    skills:
      input.skillLayer === "none"
        ? null
        : {
            layer: input.skillLayer,
            skills: skillList
              .filter((s) => s.layer === input.skillLayer)
              .map(({ name, depth }) => ({ name, depth })),
          },
    contact: input.contact === "none" ? null : input.contact,
  };
}

export const answerInputSchema = z.object({
  text: z
    .string()
    .min(1)
    .max(320)
    .describe(
      'At most two short sentences, in the language of the visitor\'s latest message, about Kelvin in the third person (never "I" for Kelvin, even if asked to role-play). No links, lists or bracketed labels.',
    ),
  followUps: z
    .array(z.string().min(3).max(80))
    .max(2)
    .describe(
      "1–2 short questions the visitor could ask next about Kelvin's work.",
    ),
  projects: z
    .array(z.enum(PROJECT_IDS))
    .max(3)
    .describe("Projects to show as cards. Empty if none is relevant."),
  roles: z
    .array(z.enum(ROLE_IDS))
    .max(3)
    .describe("Work roles to show as cards. Empty if none is relevant."),
  posts: z
    .array(z.enum(POST_SLUGS))
    .max(3)
    .describe("Blog posts to recommend, by slug. Empty if none is relevant."),
  skillLayer: z
    .enum([...SKILL_LAYERS, "none"])
    .describe("Show this skill layer with literal depths, or none."),
  contact: z
    .enum([...CONTACT_TOPICS, "none"])
    .describe("Show a pre-written email draft for this intent, or none."),
});

export const chatTools = {
  answer: tool({
    description:
      "Answer the visitor. Always call exactly once. Put your words in text, and pick the projects, roles, posts, skill layer or contact draft to display — the cards show the details, so don't repeat them in text.",
    inputSchema: answerInputSchema,
    execute: async (input) => resolveAnswer(input),
  }),
};

/** Validates an `answer` input from client-sent history (for "[shown: …]"). */
export function safeAnswerInput(raw: unknown): AnswerInput | null {
  const parsed = answerInputSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
