import type { UIMessage } from "ai";

import type {
  ProjectAccess,
  ProjectKind,
  ProjectLinks,
  ProjectOutcome,
  SkillDepth,
  SkillLayer,
} from "@/types";

/**
 * What the chat's `answer` tool returns and its cards render. Kept free of
 * runtime imports so client components can depend on it; the tool that fills
 * these shapes lives in `tools.ts` and reads the file system.
 *
 * Every card value is copied from `data.ts` or blog frontmatter by the server.
 * The model only writes `text` and `followUps` and picks ids — it never writes
 * a number or a link that a card shows.
 */

export interface PostRef {
  slug: string;
  title: string;
}

export interface ProjectCardData {
  id: string;
  title: string;
  kind: ProjectKind;
  year: number;
  claim: string;
  outcome: ProjectOutcome[];
  links: ProjectLinks;
  access: ProjectAccess;
  posts: PostRef[];
}

export interface RoleCardData {
  id: string;
  title: string;
  company: string;
  companyUrl?: string;
  type: string;
  startDate: string;
  /** `null` while the role is current. */
  endDate: string | null;
  description: string;
  highlights: string[];
  posts: PostRef[];
}

export interface PostCardData extends PostRef {
  date: string;
  description: string;
}

export interface SkillsCardData {
  layer: SkillLayer;
  skills: { name: string; depth: SkillDepth }[];
}

export const CONTACT_TOPICS = [
  "role",
  "freelance",
  "project",
  "hello",
] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

/** What the model sends: its words plus the ids of what to show. */
export interface AnswerInput {
  text: string;
  followUps: string[];
  projects: string[];
  roles: string[];
  posts: string[];
  skillLayer: SkillLayer | "none";
  contact: ContactTopic | "none";
}

/** What the server returns: the same words, with every id resolved from data. */
export interface AnswerData {
  text: string;
  followUps: string[];
  projects: ProjectCardData[];
  roles: RoleCardData[];
  posts: PostCardData[];
  skills: SkillsCardData | null;
  contact: ContactTopic | null;
}

export type ChatTools = {
  answer: { input: AnswerInput; output: AnswerData };
};

export type ChatUIMessage = UIMessage<unknown, never, ChatTools>;

/** Cards rendered per answer; a post list counts as one card. */
export const MAX_CARDS_PER_ANSWER = 3;
