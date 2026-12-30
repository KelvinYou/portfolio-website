# Public MCP server

`/api/mcp` is a read-only, stateless Model Context Protocol endpoint (Streamable
HTTP) so a visitor's own assistant can query this site. It adds two groups of
tools and calls **no model**, so it costs nothing beyond function time.

## Pieces

| Part | Owner |
|---|---|
| Endpoint, per-IP throttle (60/min, 5,000/day per instance) | `src/app/api/mcp/route.ts`, `src/lib/mcp/rate-limit.ts` |
| Tool registrations, server instructions | `src/lib/mcp/server.ts` |
| Portfolio views (profile, projects, roles, skills, posts, search) | `src/lib/mcp/profile.ts` |
| Hiring-market queries | `src/lib/mcp/market.ts` |
| Market term → portfolio skill alias table (`skill_fit`) | `src/lib/mcp/fit.ts` |
| Hiring snapshot (aggregates only) | `src/data/job-market/*.json` |
| Snapshot refresh | `node scripts/sync-job-market.mjs` |
| Tests | `src/lib/mcp/mcp.test.ts` |

Stack: `mcp-handler` 2.x on `@modelcontextprotocol/server` 2.x (needs `zod` ≥ 4.2).

## Tools (all read-only)

Ask about Kelvin: `get_profile`, `list_projects`, `get_project`,
`list_experience`, `get_role`, `get_skills`, `list_blog_posts`, `search_profile`.
Hiring market: `market_summary`, `top_skills`, `skill_demand`, `skill_fit`.

## Rules that keep it honest

- Every fact comes from `src/constants/data.ts` or blog frontmatter. No
  phone number is published anywhere on the site.
- Skills keep their depth (`shipped` / `built` / `coursework` / `gap`) and gaps
  are listed. Do not add a tool that rounds a depth up.
- Market numbers are posting counts from a dated snapshot. The source file's
  `deltas` are not exposed: its prior window is empty, so every skill would read
  as "emerging".
- Only aggregates cross from personal-os (`market/jobs/trends*.json`); raw
  postings never do.
- `/api/mcp` needs `outputFileTracingIncludes` in `next.config.ts` because posts
  are read from disk at runtime.

## Connect

```json
{ "mcpServers": { "kelvin": { "url": "https://kelvinyou.vercel.app/api/mcp" } } }
```

Stdio-only clients: `npx -y mcp-remote https://kelvinyou.vercel.app/api/mcp`.
The URL works only after the next deploy.

## Check

`npm test` (unit), then connect a real client to `next start` and call the tools;
the 2026-12-01 run is the baseline: 12 tools listed, unknown id returns
`isError`, bad JSON returns 400, the 61st request in a minute returns 429.
