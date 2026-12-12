# Site audit

Crawls a running portfolio server and scores technical and on-page SEO across every locale. The crawl
starts from `robots.txt`, every sitemap it lists, every hreflang alternate and every static App Router
page under `routesDir`, then follows internal links and redirects, so dynamic pages (`[slug]` routes),
broken links, orphan pages and pages missing from the sitemap surface too. It requests pages as
Googlebot because Next.js renders metadata into `<head>` only for known crawlers. Optionally it runs
Lighthouse on every sitemap page in every locale, and an AEO/GEO readiness pass.

It reports two scores: **SEO** and **AEO/GEO**. It replaces the earlier `audit:aeo` and
`audit:lighthouse` scripts.

## Run

```bash
cd scripts/site-audit && npm ci      # own dependencies, not the app's
npm run audit:site                    # from the repo root; server on :3000, about 10 s
node audit.mjs --lighthouse           # plus Lighthouse SEO per sitemap page (installed Chrome)
node audit.mjs --lighthouse all       # every Lighthouse category: run against `next start`, not dev
node audit.mjs --base https://kelvinyou.vercel.app --release --out out/prod-release
node --test                           # unit tests for release.mjs
```

Options: `--base <url>` (default `http://localhost:3000`), `--concurrency <n>` (default 4; use 2 on
`next dev`), `--out <dir>` (default `out/`), `--min <score>` (exit 1 below it), `--max-pages <n>`
(crawl cap, default 2000), `--min-aeo <score>`, `--lighthouse [all|<list>]`, `--runs <n>`,
`--desktop` (Lighthouse desktop preset), `--html` (keep each Lighthouse HTML report in `out/lighthouse/`).

Lighthouse categories: `seo`, `performance`, `accessibility`, `best-practices`, `agentic-browsing`.
Only `seo` counts toward the score and `--min`. Performance needs a production build; `next dev`
numbers are meaningless. Each page gets `--runs` runs (default 3 with performance, else 1) and
reports the median.

## Output

`out/report.md` holds the score, a pass table and the failing URLs per check. `out/report.json`
holds the per-URL inventory: status, classification, title, descriptions, canonical, alternates, h1,
JSON-LD. `out/` is gitignored.

Every crawled URL is classified as `indexable`, `noindex`, `canonicalized`, `redirect`, `gone`,
`error` or `asset` (a linked non-HTML file such as a PDF). Page checks apply to indexable URLs only.

## Checks

| Check | Rule |
|---|---|
| robots | `robots.txt` returns 200, does not disallow `/`, lists sitemaps that all return 200 |
| sitemap-clean | every sitemap URL returns 200, is indexable and self-canonical |
| sitemap-complete | every indexable URL appears in a sitemap |
| sitemap-alternates | sitemap hreflang matches the page's hreflang |
| broken-links | no internal link points to a 404, 410, 5xx or unreachable URL |
| link-redirect | internal links point at the final URL, not one that redirects |
| orphan | every indexable page is linked from the server HTML of another page (JS-only links do not count) |
| canonical-elsewhere | a URL that canonicalizes elsewhere is declared in `config.json` with its reason |
| lang | `<html lang>` equals the URL locale |
| title / -length / -unique | one non-empty title, within the locale limit, not brand-only, unique per locale |
| description / -length / -unique | one non-empty description, within the locale range, unique per locale |
| localized-head | a zh or ms description differs from the en one |
| canonical | one absolute, self-referencing canonical on the site origin |
| hreflang | covers self, every locale with an indexable version, and x-default; reciprocal |
| h1 | exactly one `<h1>` |
| social | og:title, og:description, og:image, og:url, twitter:card |
| link-text | no generic link text such as "Learn more" (per-locale list in `config.json`) |
| img-alt | every `<img>` has an `alt` attribute |
| json-ld-valid / json-ld-home | every JSON-LD block parses; the home page declares `homeJsonLd` types |
| lighthouse-seo | with `--lighthouse`: Lighthouse SEO category is 100 |

### AEO / GEO checks (`geo.mjs`)

| Check | Rule |
|---|---|
| ai-crawlers | robots.txt lets each `aiBots` crawler fetch `/` |
| llms-txt | `/llms.txt` is plain text with an H1 and absolute links |
| ard | `/.well-known/ard.json` lists at least one entry |
| feed | `/feed.xml` serves RSS |
| route-schema | each `routeJsonLd` route declares its schema.org types, in every locale |
| post-schema | every post under `postPrefix` has BlogPosting with datePublished and a Person author, and a visible `<time datetime>` |
| main-landmark | every indexable page has exactly one `<main>` |
| answer-coverage | each `release.json` page contains its expected terms in server HTML |
| crawler-probes | Googlebot, Bingbot and OAI-SearchBot get indexable HTML 200 with snippets allowed |
| lighthouse-agentic | with `--lighthouse`: agentic browsing meets the `release.json` minimum |

Each score = Σ weight × (passed ÷ applicable) ÷ Σ weight, over the group's checks that applied to at
least one subject.

## Release and readiness

- `--release` runs the crawl plus all five Lighthouse categories on the `release.json` pages, and
  exits 1 if the crawl is truncated, a category misses its budget, or an answer or crawler check fails.
- The answer and crawler checks run on every audit, without Chrome (`--readiness` is kept as a
  no-op alias). The answer check looks for each
  page's expected `terms` in the `<main>` server HTML (falling back to the body minus nav and footer).
  The crawler check evaluates robots rules, the HTTP response and snippet directives for Googlebot,
  Bingbot and OAI-SearchBot.

Field Core Web Vitals, Search Console indexing and AI answer visibility need external evidence:
repeat the `release.json` questions on Google AI Mode, Bing Copilot and ChatGPT Search and note
whether the answer cites this site.

## config.json

Site facts the crawl cannot infer: locales, length limits per locale (zh limits are half of en
because snippets are cut by pixel width), the brand pattern for brand-only titles, and exceptions.
Each exception carries its reason; add one only for a deliberate decision, never to make a failing
check pass.
