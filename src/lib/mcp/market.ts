import trends from "@/data/job-market/trends.json";
import byRole from "@/data/job-market/trends-by-role.json";

/**
 * Query layer over the MY/SG hiring snapshot. Pure functions: the MCP server
 * wraps them, the tests call them directly.
 *
 * The snapshot is aggregate skill counts from ~1,100 postings (Jobstreet,
 * Indeed, LinkedIn). `deltas` in the source file is deliberately NOT exposed:
 * its prior window is empty, so every skill reads as "emerging".
 */

type Counted = [skill: string, count: number];
type CountedPct = [skill: string, count: number, pct: number];

export type MarketLocation = "Malaysia" | "Singapore";
export type MarketRole = "ai" | "frontend";

const LOCATIONS: readonly MarketLocation[] = ["Malaysia", "Singapore"];
const ROLES: readonly MarketRole[] = ["ai", "frontend"];

const overall = trends.top_overall as unknown as Counted[];
const byLocation = trends.top_by_location as unknown as Record<
  string,
  Counted[]
>;
const roleCombined = byRole.top_by_role_combined as unknown as Record<
  string,
  CountedPct[]
>;
const roleLocation = byRole.top_by_role_location as unknown as Record<
  string,
  Counted[]
>;
const roleTotals = byRole.role_totals as Record<string, number>;

export const snapshot = {
  generatedAt: trends.generated_at,
  windowDays: trends.window_days,
  totalPostings: trends.total_jobs,
  postingsWithSkills: trends.jobs_with_skills,
  sources: Object.keys(trends.top_by_source),
};

const norm = (s: string) => s.trim().toLowerCase();

export function isLocation(v: string): v is MarketLocation {
  return (LOCATIONS as readonly string[]).includes(v);
}
export function isRole(v: string): v is MarketRole {
  return (ROLES as readonly string[]).includes(v);
}

export function marketSummary() {
  return {
    snapshot,
    roles: roleTotals,
    locations: LOCATIONS,
    note: "Counts are postings mentioning a skill, not salaries. Snapshot date is in snapshot.generatedAt.",
  };
}

export function topSkills(opts: {
  location?: MarketLocation;
  role?: MarketRole;
  limit?: number;
}) {
  const limit = Math.min(Math.max(opts.limit ?? 15, 1), 50);
  const { location, role } = opts;

  if (role && location) {
    const rows = roleLocation[`${role}_${location}`] ?? [];
    const total = roleTotals[role] ?? 0;
    return {
      scope: { role, location },
      skills: rows
        .slice(0, limit)
        .map(([skill, postings]) => ({ skill, postings })),
      note: `Postings mentioning the skill within ${role} roles in ${location}. All-location ${role} postings: ${total}.`,
      snapshot,
    };
  }
  if (role) {
    return {
      scope: { role },
      skills: (roleCombined[role] ?? [])
        .slice(0, limit)
        .map(([skill, postings, pctOfRolePostings]) => ({
          skill,
          postings,
          pctOfRolePostings,
        })),
      snapshot,
    };
  }
  const rows = location ? (byLocation[location] ?? []) : overall;
  return {
    scope: { location: location ?? "all" },
    skills: rows
      .slice(0, limit)
      .map(([skill, postings]) => ({ skill, postings })),
    snapshot,
  };
}

export function skillDemand(skill: string) {
  const key = norm(skill);
  const find = (rows: Counted[] | CountedPct[]) =>
    rows.find(([name]) => norm(name) === key)?.[1] ?? null;

  const found = {
    overall: find(overall),
    malaysia: find(byLocation.Malaysia ?? []),
    singapore: find(byLocation.Singapore ?? []),
    aiRoles: find(roleCombined.ai ?? []),
    frontendRoles: find(roleCombined.frontend ?? []),
  };
  const tracked = Object.values(found).some((v) => v !== null);
  return {
    skill: key,
    tracked,
    postings: found,
    note: tracked
      ? "null means the skill is outside that list's top entries, not zero demand."
      : "Not in any top list of this snapshot. Try top_skills to see what is tracked.",
    snapshot,
  };
}
