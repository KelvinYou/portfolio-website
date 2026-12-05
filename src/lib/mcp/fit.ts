import { skillList } from "@/constants/data";
import { topSkills, type MarketRole } from "@/lib/mcp/market";
import type { SkillDepth } from "@/types";

/**
 * Market skill → the portfolio skills that honestly cover it. Hand-written and
 * conservative: a market term maps only where the portfolio skill is the same
 * thing or a strict specialisation. Generic terms ("ai", "automation",
 * "backend", "fintech") stay unmapped rather than being claimed.
 */
const ALIASES: Record<string, string[]> = {
  llm: ["LLM Integration (Claude API)", "Claude Agent SDK"],
  "agentic ai": ["Multi-agent Systems", "Claude Agent SDK"],
  "ai agents": ["Multi-agent Systems", "Claude Agent SDK"],
  "ci/cd": ["GitHub Actions (CI/CD)"],
  "machine learning": ["scikit-learn"],
  javascript: ["TypeScript"],
  "node.js": ["Node.js"],
  postgres: ["PostgreSQL"],
  "rest api": ["Spring Boot", "FastAPI", "Node.js"],
  "full-stack": ["TypeScript", "Kotlin"],
};

const RANK: Record<SkillDepth, number> = {
  shipped: 3,
  built: 2,
  coursework: 1,
  gap: 0,
};

export function skillFit(role: MarketRole, limit = 15) {
  const byName = new Map(skillList.map((s) => [s.name.toLowerCase(), s]));
  const rows = topSkills({ role, limit }).skills.map((m) => {
    const key = m.skill.toLowerCase();
    const names = [m.skill, ...(ALIASES[key] ?? [])];
    const matches = names.flatMap((n) => {
      const s = byName.get(n.toLowerCase());
      return s ? [s] : [];
    });
    const best = matches.sort((a, b) => RANK[b.depth] - RANK[a.depth])[0];
    return {
      skill: m.skill,
      postings: m.postings,
      kelvinDepth: best?.depth ?? "not listed",
      matchedVia: best?.name ?? null,
    };
  });
  return {
    role,
    rows,
    note: "Matching uses a small hand-written alias table. 'not listed' covers both a real gap and generic terms (ai, backend, automation) that no single skill represents.",
  };
}
