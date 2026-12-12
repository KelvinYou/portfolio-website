# Search, answer engines and agent discovery

How crawlers, answer engines (AEO / GEO) and AI agents find, attribute and
quote this site. Paths are relative to the repository root.

## Ownership

| Signal | Owner |
|---|---|
| Canonical, hreflang, RSS link per page | `alternatesFor()` in `src/lib/seo.tsx` |
| schema.org JSON-LD | `JsonLd` + builders in `src/lib/seo.tsx`; each page assembles its graph |
| `robots.txt`, `sitemap.xml`, `feed.xml` | `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/feed.xml/route.ts` |
| `/llms.txt` | `src/app/llms.txt/route.ts`, generated from `data.ts` and the MDX posts |
| `/.well-known/ard.json` (Agentic Resource Discovery) | `src/app/.well-known/ard.json/route.ts`; advertises the [MCP server](mcp.md) |

## Rules

- **Every page sets its own canonical** with `alternatesFor(path, locale)`:
  self-referencing in the reader's locale, plus every language variant and
  `x-default`. The locale layout sets no canonical, because a layout canonical is
  inherited by every page that forgets one. Until 2026-12-10 every blog post
  inherited the home page's canonical.
- **JSON-LD goes through `<JsonLd graph={[…]} />`**, a real `<script>` tag. Never
  put JSON-LD in `metadata.other`: Next renders that as a `<meta>` tag no parser
  reads. Nodes reference the one `Person` by `PERSON_ID` and the site by
  `WEBSITE_ID` instead of restating them.
- **Per route:** home — `Person`, `WebSite`, `ProfilePage`; `/projects` —
  `CollectionPage` + `ItemList` of `SoftwareSourceCode`; `/blog` — `Blog` with
  `blogPost` entries; a post — `BlogPosting` with `datePublished`, author and
  `isPartOf` the blog.
- **Meta descriptions stay 50–160 characters**; longer ones are cut mid-claim.
- **Generated files read data, never restate it.** `llms.txt` lists only public
  project links; the ARD manifest reads tool names from `registerTools()`.

## Checks

One tool: `npm run audit:site` ([`scripts/site-audit/`](../scripts/site-audit/README.md);
first `cd scripts/site-audit && npm ci`). It crawls every sitemap, hreflang and
route URL in every locale and reports two scores:

- **SEO** — sitemap reconciliation, orphans, broken links, per-locale title and
  description, canonical, hreflang, h1, social tags, JSON-LD validity.
- **AEO/GEO** — robots.txt lets the answer-engine crawlers in (`aiBots` in
  `config.json`), `llms.txt`, ARD manifest, RSS feed, schema.org types per key
  route and per post, one `<main>` per page, the `release.json` answers present
  in server HTML, and Googlebot / Bingbot / OAI-SearchBot probes.
- `--lighthouse all` adds Lighthouse per sitemap page, including **Agentic
  Browsing** (counted in AEO/GEO). It scores the fraction of *applicable*
  checks, so a check whose file is missing is skipped rather than failed; read
  which ones ran. WebMCP checks stay not-applicable until the pages register
  in-page tools. `--desktop` and `--html` match the old Lighthouse script.
- **Known local false positive:** against `localhost`, Lighthouse's SEO
  `canonical` audit fails with "Points to another hreflang location". next-intl's
  middleware sends hreflang `Link` headers built from the request host, so the
  local URL and the production canonical both appear as alternates. In
  production the page URL equals the canonical and the audit passes; confirm with
  `npm run audit:site -- --base https://kelvinyou.vercel.app --lighthouse`.
