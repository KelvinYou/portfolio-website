import { z } from "zod";

import { skillFit } from "@/lib/mcp/fit";
import {
  getProfile,
  getProject,
  getRole,
  getSkills,
  listPosts,
  listProjects,
  listRoles,
  searchProfile,
} from "@/lib/mcp/profile";
import {
  isLocation,
  isRole,
  marketSummary,
  skillDemand,
  topSkills,
} from "@/lib/mcp/market";

/**
 * Tool registrations for the public MCP endpoint (`/api/mcp`). Two groups:
 * "Ask about Kelvin" (portfolio data) and "MY/SG hiring market" (aggregate skill
 * counts). Every tool is read-only and returns JSON text. No tool calls a model:
 * the visitor's own assistant does the reasoning, so there is nothing to bill.
 */

export const SERVER_INFO = { name: "kelvin-you", version: "1.0.0" };

export const INSTRUCTIONS = [
  "Facts about Kelvin You (full-stack engineer, KL) and a snapshot of the MY/SG AI + frontend hiring market.",
  "Answer only from tool results; if a tool returns nothing, say it is not in the data.",
  "Skills carry a depth: shipped / built / coursework / gap. Report the depth, do not upgrade it.",
  "Market numbers are posting counts from a dated snapshot, not salaries or forecasts.",
].join(" ");

type ToolResult = {
  content: { type: "text"; text: string }[];
  isError?: boolean;
};

const ok = (data: unknown): ToolResult => ({
  content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});
const missing = (what: string, valid: string[]): ToolResult => ({
  isError: true,
  content: [
    {
      type: "text",
      text: `Unknown ${what}. Valid values: ${valid.join(", ")}`,
    },
  ],
});

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;
const LAYERS = ["interface", "server", "ai", "ops"] as const;

// The SDK's server type is not re-exported by mcp-handler; the callback shape is all we need.
type Registrar = Parameters<
  Parameters<typeof import("mcp-handler").createMcpHandler>[0]
>[0];

export function registerTools(server: Registrar) {
  // --- Ask about Kelvin -------------------------------------------------
  server.registerTool(
    "get_profile",
    {
      title: "Kelvin's profile",
      description:
        "Name, positioning line, summary, location and public links.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => ok(getProfile()),
  );

  server.registerTool(
    "list_projects",
    {
      title: "List projects",
      description:
        "All projects with id, kind, year, access (public/private/building) and the one-line claim. Use get_project for outcomes and links.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => ok(listProjects()),
  );

  server.registerTool(
    "get_project",
    {
      title: "Project detail",
      description:
        "One project: claim, measured outcomes, links, stack and write-ups.",
      inputSchema: z.object({
        id: z.string().describe("Project id from list_projects"),
      }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const p = getProject(id);
      return p
        ? ok(p)
        : missing(
            "project id",
            listProjects().map((x) => x.id),
          );
    },
  );

  server.registerTool(
    "list_experience",
    {
      title: "List roles",
      description: "Work history, newest first: id, title, company, dates.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => ok(listRoles()),
  );

  server.registerTool(
    "get_role",
    {
      title: "Role detail",
      description:
        "One role: description, responsibilities, skills and delivered projects.",
      inputSchema: z.object({
        id: z.string().describe("Role id from list_experience"),
      }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const r = getRole(id);
      return r
        ? ok(r)
        : missing(
            "role id",
            listRoles().map((x) => x.id),
          );
    },
  );

  server.registerTool(
    "get_skills",
    {
      title: "Skills with depth",
      description:
        "Skills with literal depth (shipped/built/coursework/gap). Optionally filter by layer. Gaps are listed on purpose.",
      inputSchema: z.object({
        layer: z
          .enum(LAYERS)
          .optional()
          .describe("interface, server, ai or ops"),
      }),
      annotations: READ_ONLY,
    },
    async ({ layer }) => ok(getSkills(layer)),
  );

  server.registerTool(
    "list_blog_posts",
    {
      title: "Blog posts",
      description:
        "Technical write-ups, newest first, with URLs. Optional tag filter.",
      inputSchema: z.object({
        tag: z.string().optional(),
        limit: z.number().int().min(1).max(20).optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ tag, limit }) => ok(listPosts({ tag, limit })),
  );

  server.registerTool(
    "search_profile",
    {
      title: "Search everything",
      description:
        "Keyword search across projects, roles, posts and skills. Returns ranked hits with ids to open with get_project / get_role.",
      inputSchema: z.object({
        query: z.string().min(2).max(100),
        limit: z.number().int().min(1).max(20).optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ query, limit }) => ok(searchProfile(query, limit)),
  );

  // --- MY/SG hiring market ---------------------------------------------
  server.registerTool(
    "market_summary",
    {
      title: "Market snapshot info",
      description:
        "What the hiring snapshot covers: posting counts, sources, snapshot date, role and location filters.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => ok(marketSummary()),
  );

  server.registerTool(
    "top_skills",
    {
      title: "Top in-demand skills",
      description:
        "Most-mentioned skills in MY/SG job postings, optionally for one role (ai, frontend) and/or one location (Malaysia, Singapore).",
      inputSchema: z.object({
        role: z.enum(["ai", "frontend"]).optional(),
        location: z.enum(["Malaysia", "Singapore"]).optional(),
        limit: z.number().int().min(1).max(50).optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ role, location, limit }) => {
      if (role && !isRole(role)) return missing("role", ["ai", "frontend"]);
      if (location && !isLocation(location))
        return missing("location", ["Malaysia", "Singapore"]);
      return ok(topSkills({ role, location, limit }));
    },
  );

  server.registerTool(
    "skill_demand",
    {
      title: "Demand for one skill",
      description:
        "Posting counts mentioning one skill: overall, per country and in AI / frontend roles. null means outside that list's top entries.",
      inputSchema: z.object({ skill: z.string().min(1).max(60) }),
      annotations: READ_ONLY,
    },
    async ({ skill }) => ok(skillDemand(skill)),
  );

  server.registerTool(
    "skill_fit",
    {
      title: "Kelvin vs market demand",
      description:
        "For the top skills of a role, shows how many postings mention each and the depth at which Kelvin holds it (shipped/built/coursework/gap/not listed).",
      inputSchema: z.object({
        role: z.enum(["ai", "frontend"]),
        limit: z.number().int().min(1).max(25).optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ role, limit }) => ok(skillFit(role, limit)),
  );
}
