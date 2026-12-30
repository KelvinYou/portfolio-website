import { describe, expect, it } from "vitest";

import {
  experiences,
  personalInfo,
  projects,
  skillList,
} from "@/constants/data";
import {
  getProfile,
  getProject,
  getRole,
  getSkills,
  listPosts,
  searchProfile,
} from "@/lib/mcp/profile";
import { skillDemand, snapshot, topSkills } from "@/lib/mcp/market";
import { takeMcpToken } from "@/lib/mcp/rate-limit";
import { registerTools } from "@/lib/mcp/server";

describe("profile tools read from data.ts", () => {
  it("never exposes a phone number", () => {
    // The site publishes no phone number, so neither the source nor the tool may.
    const json = JSON.stringify([personalInfo, getProfile()]);
    expect(json).not.toMatch(/"phone"|\+?60\d{8,10}/);
    expect(getProfile().name).toBe(personalInfo.name);
  });

  it("returns every project and role by id, and null for unknown ids", () => {
    for (const p of projects) expect(getProject(p.id)?.claim).toBe(p.claim);
    for (const e of experiences) expect(getRole(e.id)?.company).toBe(e.company);
    expect(getProject("nope")).toBeNull();
    expect(getRole("nope")).toBeNull();
  });

  it("reports skill depth verbatim and keeps the gaps visible", () => {
    const all = getSkills();
    expect(all.skills).toHaveLength(skillList.length);
    expect(all.gaps.length).toBeGreaterThan(0);
    for (const s of getSkills("ai").skills) expect(s.layer).toBe("ai");
  });

  it("filters posts by tag and caps the limit", () => {
    expect(listPosts({ limit: 3 }).length).toBeLessThanOrEqual(3);
    expect(listPosts({ tag: "no-such-tag-xyz" })).toEqual([]);
    for (const p of listPosts()) expect(p.url).toContain(`/blog/${p.slug}`);
  });

  it("searches by keyword and ignores empty queries", () => {
    expect(searchProfile("   ")).toEqual([]);
    const hits = searchProfile(projects[0].title.split(" ")[0]);
    expect(hits.length).toBeGreaterThan(0);
    expect(searchProfile("zzzqqq")).toEqual([]);
  });
});

describe("market tools", () => {
  it("returns top skills for each scope", () => {
    expect(topSkills({}).skills.length).toBeGreaterThan(0);
    expect(topSkills({ role: "ai" }).skills.length).toBeGreaterThan(0);
    expect(
      topSkills({ role: "ai", location: "Malaysia" }).skills.length,
    ).toBeGreaterThan(0);
    expect(topSkills({ limit: 3 }).skills).toHaveLength(3);
  });

  it("dates every answer and never exposes deltas", () => {
    expect(snapshot.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
    expect(JSON.stringify(topSkills({}))).not.toContain("emerging");
  });

  it("looks a skill up case-insensitively and flags untracked ones", () => {
    expect(skillDemand("Python").tracked).toBe(true);
    expect(skillDemand("python").postings.overall).toBeGreaterThan(0);
    expect(skillDemand("cobol-xyz").tracked).toBe(false);
  });
});

describe("rate limit", () => {
  it("allows 60 per minute per key, then recovers", () => {
    const t0 = Date.UTC(2030, 0, 1, 12, 0, 0);
    for (let i = 0; i < 60; i++) expect(takeMcpToken("a", t0 + i)).toBe(true);
    expect(takeMcpToken("a", t0 + 100)).toBe(false);
    expect(takeMcpToken("b", t0 + 100)).toBe(true);
    expect(takeMcpToken("a", t0 + 61_000)).toBe(true);
  });
});

describe("server registration", () => {
  it("registers exactly the documented read-only tools", () => {
    const seen: { name: string; readOnly: boolean }[] = [];
    registerTools({
      registerTool: (
        name: string,
        config: { annotations?: { readOnlyHint?: boolean } },
      ) => {
        seen.push({
          name,
          readOnly: config.annotations?.readOnlyHint === true,
        });
      },
    } as unknown as Parameters<typeof registerTools>[0]);
    expect(seen.map((s) => s.name).sort()).toEqual([
      "get_profile",
      "get_project",
      "get_role",
      "get_skills",
      "list_blog_posts",
      "list_experience",
      "list_projects",
      "market_summary",
      "search_profile",
      "skill_demand",
      "skill_fit",
      "top_skills",
    ]);
    expect(seen.every((s) => s.readOnly)).toBe(true);
  });
});

describe("skill_fit", () => {
  it("maps market terms to portfolio skills only through the alias table", async () => {
    const { skillFit } = await import("@/lib/mcp/fit");
    const rows = skillFit("ai", 25).rows;
    const llm = rows.find((r) => r.skill === "llm");
    expect(llm?.kelvinDepth).toBe("built");
    expect(llm?.matchedVia).toContain("Claude");
    const generic = rows.find((r) => r.skill === "ai");
    expect(generic?.kelvinDepth).toBe("not listed");
  });
});
