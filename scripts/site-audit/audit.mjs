#!/usr/bin/env node
/**
 * Site-wide audit of a running portfolio server. Seeds the crawl with robots.txt, every sitemap it
 * lists, every hreflang alternate and every static App Router page, then follows internal links and
 * redirects so dynamic pages, broken links and orphans surface too. Scores the checks in main().
 * Optional --lighthouse adds Google Lighthouse per sitemap page (every locale): its SEO category joins
 * the score, the other categories (performance, accessibility, best-practices, agentic-browsing) are
 * reported separately, each as the median of --runs runs. A second score covers AEO / GEO: AI crawler
 * access, llms.txt, ARD, feed, structured data per route and post, and the release.json answers.
 * See README.md.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "node-html-parser";
import {
  checkReadiness,
  lighthouseBudgets,
  readinessSection,
} from "./release.mjs";
import {
  aiCrawlerProblem,
  ardProblem,
  deepTypes,
  feedProblem,
  llmsTxtProblem,
  postProblem,
} from "./geo.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(here, "config.json"), "utf8"));
const repoRoot = join(here, "..", "..");
const args = parseArgs(process.argv.slice(2));
// Always loaded: its answer and crawler checks feed the AEO/GEO score on every run.
const release = JSON.parse(readFileSync(join(here, "release.json"), "utf8"));
const BASE = (args.base ?? "http://localhost:3000").replace(/\/$/, "");
const OUT = args.out ?? join(here, "out");
// Next.js streams metadata into <body> for ordinary browsers but renders it in <head> for known
// crawlers, so the audit identifies as Googlebot to see what search engines see.
const UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BRAND_ONLY = new RegExp(`^\\s*(${cfg.brand})\\s*$`, "i");
// Lighthouse's `link-text` blocklist (en) plus the per-locale equivalents in config.json.
const GENERIC_LINK_TEXT = new Set([
  "click here",
  "click this",
  "go",
  "here",
  "information",
  "learn more",
  "more",
  "more info",
  "more information",
  "right here",
  "read more",
  "see more",
  "start",
  "this",
  "continue",
  ...(cfg.genericLinkText ?? []),
]);
const NON_DEFAULT = cfg.locales.filter((l) => l !== cfg.defaultLocale);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, "");
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) out[key] = true;
    else out[key] = argv[++i];
  }
  return out;
}

/** "/zh/blog" -> "zh"; anything else -> default locale. */
const localeOf = (path) =>
  NON_DEFAULT.find((l) => path === `/${l}` || path.startsWith(`/${l}/`)) ??
  cfg.defaultLocale;

/** Locale-free path: "/zh/blog" -> "/blog", "/zh" -> "/". */
const basePath = (path) => {
  const l = localeOf(path);
  if (l === cfg.defaultLocale) return path;
  return path.slice(l.length + 1) || "/";
};

const withLocale = (path, locale) =>
  locale === cfg.defaultLocale
    ? path
    : path === "/"
      ? `/${locale}`
      : `/${locale}${path}`;

const toPath = (url) => {
  const p = new URL(url, BASE).pathname.replace(/\/+$/, "");
  return p || "/";
};

/** Fetches without following redirects. Retries network errors and 5xx because `next dev` compiles on
 * demand and can fail while recompiling; a real server error still fails after the retries. */
async function get(path, userAgent = UA, attempt = 1) {
  try {
    const res = await fetch(BASE + path, {
      redirect: "manual",
      headers: { "user-agent": userAgent },
      signal: AbortSignal.timeout(120_000),
    });
    const contentType = res.headers.get("content-type") ?? "";
    // Linked files (PDFs, media) only need a status; skip downloading their bytes.
    const textual = /html|xml|text|json/.test(contentType);
    const body = textual ? await res.text() : (await res.body?.cancel(), "");
    if (res.status >= 500 && attempt < 4) throw new Error(`HTTP ${res.status}`);
    return {
      status: res.status,
      location: res.headers.get("location"),
      xRobots: res.headers.get("x-robots-tag") ?? "",
      html: contentType.includes("text/html"),
      body,
    };
  } catch (error) {
    if (attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
      return get(path, userAgent, attempt + 1);
    }
    return {
      status: 0,
      location: null,
      xRobots: "",
      html: false,
      body: "",
      error: String(error.cause ?? error),
    };
  }
}

/** Visits seeds and every path a visit returns, `size` at a time, until the queue drains or `max`
 * paths have been queued. Returns the visit results and whether the cap cut the crawl short. */
async function crawlQueue(seeds, size, max, visit) {
  const seen = new Set(seeds);
  const queue = [...seeds];
  const results = [];
  let active = 0;
  let truncated = false;
  await new Promise((resolve, reject) => {
    const pump = () => {
      if (!queue.length && !active) return resolve();
      while (active < size && queue.length) {
        active++;
        visit(queue.shift()).then(({ result, next }) => {
          results.push(result);
          for (const path of next) {
            if (seen.has(path)) continue;
            if (seen.size >= max) {
              truncated = true;
              continue;
            }
            seen.add(path);
            queue.push(path);
          }
          active--;
          pump();
        }, reject);
      }
    };
    pump();
  });
  return { results, truncated };
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]);
      }
    }),
  );
  return results;
}

/** Static App Router pages (no dynamic segment), route groups removed. */
function scanRoutes(dir, segs = []) {
  const routes = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name.includes("[")) continue;
      const seg = /^\(.*\)$/.test(entry.name) ? [] : [entry.name];
      routes.push(...scanRoutes(join(dir, entry.name), [...segs, ...seg]));
    } else if (entry.name === "page.tsx") {
      routes.push(`/${segs.join("/")}`);
    }
  }
  return routes;
}

function parseSitemap(xml) {
  const entries = [];
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1];
    if (!loc) continue;
    const alternates = {};
    for (const m of block.matchAll(
      /<xhtml:link[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/g,
    )) {
      alternates[m[1]] = toPath(m[2]);
    }
    entries.push({
      path: toPath(loc),
      origin: new URL(loc).origin,
      alternates,
    });
  }
  return entries;
}

/** Same-site paths a page links to. Hash-only, mailto:, tel:, javascript: and other-origin links are
 * dropped; query and fragment are removed because the crawl keys pages by path. */
function internalLinks(root, pagePath, origins) {
  const links = new Set();
  for (const a of root.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href").trim();
    if (
      !href ||
      href.startsWith("#") ||
      /^(mailto|tel|javascript|data):/i.test(href)
    )
      continue;
    let url;
    try {
      url = new URL(href, BASE + pagePath);
    } catch {
      continue; // Unparseable href: not a crawlable link, and browsers ignore it too.
    }
    if (!origins.has(url.origin)) continue;
    links.add(url.pathname.replace(/\/+$/, "") || "/");
  }
  return [...links];
}

function analyze(body, path, origins) {
  const root = parse(body, { comment: false });
  const titles = root
    .querySelectorAll("title")
    .filter((t) => !t.closest("svg"));
  const meta = (key) =>
    root
      .querySelectorAll("meta")
      .filter(
        (m) =>
          m.getAttribute("name") === key || m.getAttribute("property") === key,
      )
      .map((m) => m.getAttribute("content") ?? "");
  const alternates = {};
  for (const link of root.querySelectorAll('link[rel="alternate"]')) {
    const lang = link.getAttribute("hreflang") ?? link.getAttribute("hrefLang");
    if (lang) alternates[lang] = link.getAttribute("href");
  }
  const jsonLd = root
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => {
      try {
        const data = JSON.parse(s.text);
        const nodes = (Array.isArray(data) ? data : [data]).flatMap(
          (n) => n["@graph"] ?? [n],
        );
        return { ok: true, types: nodes.map((n) => n["@type"]).flat(), nodes };
      } catch (error) {
        return { ok: false, error: String(error).slice(0, 120) };
      }
    });
  return {
    lang: root.querySelector("html")?.getAttribute("lang") ?? null,
    title: titles[0]?.text.trim() ?? "",
    titleCount: titles.length,
    descriptions: meta("description"),
    robots: meta("robots").join(",").toLowerCase(),
    canonicals: root
      .querySelectorAll('link[rel="canonical"]')
      .map((l) => l.getAttribute("href")),
    alternates,
    og: {
      title: meta("og:title")[0],
      description: meta("og:description")[0],
      image: meta("og:image")[0],
      url: meta("og:url")[0],
      twitter: meta("twitter:card")[0],
    },
    h1: root
      .querySelectorAll("h1")
      .map((h) => h.text.replace(/\s+/g, " ").trim()),
    // textContent includes visually hidden context (sr-only), which search engines and Lighthouse read.
    genericLinks: root
      .querySelectorAll("a[href]")
      .filter((link) =>
        GENERIC_LINK_TEXT.has(
          link.textContent.replace(/\s+/g, " ").trim().toLowerCase(),
        ),
      )
      .map(
        (link) =>
          `"${link.textContent.trim()}" -> ${link.getAttribute("href")}`,
      ),
    imgsWithoutAlt: root
      .querySelectorAll("img")
      .filter((i) => i.getAttribute("alt") === undefined)
      .map((i) => i.getAttribute("src")),
    jsonLd: jsonLd.map((entry) =>
      entry.ok ? { ok: true, types: entry.types } : entry,
    ),
    ldNodes: jsonLd.flatMap((j) => j.nodes ?? []),
    mainCount: root.querySelectorAll('main, [role="main"]').length,
    timeDatetime: root
      .querySelectorAll("time")
      .some((t) => t.getAttribute("datetime") || t.getAttribute("dateTime")),
    links: internalLinks(root, path, origins),
  };
}

/** Declared canonical target for a locale-free path. A key ending in "/*" covers every path under it,
 * and a "*" in its target stands for the matched rest. */
function canonicalTarget(bp) {
  const exact = cfg.canonicalElsewhere[bp];
  if (exact) return exact.target;
  for (const [key, { target }] of Object.entries(cfg.canonicalElsewhere)) {
    if (!key.endsWith("/*")) continue;
    const prefix = key.slice(0, -1);
    if (bp.startsWith(prefix))
      return target.replace("*", bp.slice(prefix.length));
  }
  return undefined;
}

function classify(page, siteOrigin) {
  if (page.status >= 300 && page.status < 400) return "redirect";
  if (page.status === 404 || page.status === 410) return "gone";
  if (page.status !== 200) return "error";
  // A linked file (PDF, image, media) has no head to score.
  if (!page.seo) return "asset";
  const a = page.seo;
  if (/noindex/.test(a.robots) || /noindex/i.test(page.xRobots))
    return "noindex";
  const canonical = a.canonicals[0];
  // A relative canonical still names a URL; the `canonical` check scores it for not being absolute.
  if (canonical && toPath(canonical) !== page.path) return "canonicalized";
  if (
    canonical &&
    /^https?:/.test(canonical) &&
    !canonical.startsWith(siteOrigin)
  )
    return "canonicalized";
  return "indexable";
}

async function main() {
  const robots = await get("/robots.txt");
  const sitemapPaths = [...robots.body.matchAll(/^Sitemap:\s*(\S+)/gim)].map(
    (m) => toPath(m[1]),
  );
  const sitemapFetches = await pool(sitemapPaths, 4, async (p) => ({
    path: p,
    ...(await get(p)),
  }));
  const sitemapEntries = sitemapFetches.flatMap((s) =>
    s.status === 200 ? parseSitemap(s.body) : [],
  );
  const siteOrigin = sitemapEntries[0]?.origin ?? BASE;

  const inSitemap = new Set();
  for (const e of sitemapEntries) {
    inSitemap.add(e.path);
    Object.values(e.alternates).forEach((p) => inSitemap.add(p));
  }
  const routes = scanRoutes(join(repoRoot, cfg.routesDir));
  const seeds = new Set([
    ...inSitemap,
    ...routes.flatMap((r) => cfg.locales.map((l) => withLocale(r, l))),
  ]);
  // Links may name the local server or the public origin the sitemap advertises; both are this site.
  const origins = new Set([new URL(BASE).origin, siteOrigin]);
  const internalPath = (url) => {
    const u = new URL(url, BASE);
    return origins.has(u.origin) ? toPath(u.href) : null;
  };

  const crawled = await crawlQueue(
    [...seeds].sort(),
    Number(args.concurrency ?? 4),
    Number(args["max-pages"] ?? 2000),
    async (path) => {
      const res = await get(path);
      const page = {
        path,
        locale: localeOf(path),
        status: res.status,
        location: res.location,
        xRobots: res.xRobots,
      };
      if (res.status === 200 && res.html)
        page.seo = analyze(res.body, path, origins);
      page.kind = classify(page, siteOrigin);
      const redirectTarget = page.location && internalPath(page.location);
      const next = [
        ...(page.seo?.links ?? []),
        ...(redirectTarget ? [redirectTarget] : []),
      ];
      return { result: page, next };
    },
  );
  const pages = crawled.results.sort((a, b) => a.path.localeCompare(b.path));
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const indexable = pages.filter((p) => p.kind === "indexable");
  // A link to a redirect counts as a link to where the redirect lands (one hop).
  const landing = (path) => {
    const target = byPath.get(path);
    return target?.kind === "redirect" && target.location
      ? (internalPath(target.location) ?? path)
      : path;
  };
  const inbound = new Map();
  for (const p of pages) {
    for (const target of p.seo?.links ?? []) {
      const dest = landing(target);
      if (dest === p.path) continue;
      inbound.set(dest, (inbound.get(dest) ?? new Set()).add(p.path));
    }
  }

  const results = [];
  const check = (id, weight, label, subjects, test, group = "seo") => {
    const failures = [];
    for (const s of subjects) {
      const problem = test(s);
      if (problem) failures.push(`${s.path ?? s}: ${problem}`);
    }
    results.push({
      id,
      group,
      weight,
      label,
      applicable: subjects.length,
      passed: subjects.length - failures.length,
      failures,
    });
  };
  const dupes = (field) => {
    const seen = new Map();
    for (const p of indexable) {
      const value = field(p);
      if (!value) continue;
      const key = `${p.locale}\u0000${value}`;
      seen.set(key, [...(seen.get(key) ?? []), p.path]);
    }
    return (p) => {
      const others = (seen.get(`${p.locale}\u0000${field(p)}`) ?? []).filter(
        (x) => x !== p.path,
      );
      return others.length
        ? `shared with ${others.slice(0, 3).join(", ")}${others.length > 3 ? ` +${others.length - 3}` : ""}`
        : null;
    };
  };

  // Site level
  check(
    "robots",
    2,
    "robots.txt lists sitemaps and every sitemap returns 200",
    ["/robots.txt"],
    () => {
      if (robots.status !== 200) return `status ${robots.status}`;
      if (/^Disallow:\s*\/\s*$/im.test(robots.body))
        return "disallows the whole site";
      if (!sitemapPaths.length) return "no Sitemap: line";
      const bad = sitemapFetches
        .filter((s) => s.status !== 200)
        .map((s) => `${s.path} ${s.status}`);
      return bad.length ? `sitemaps failing: ${bad.join(", ")}` : null;
    },
  );
  const sitemapPages = [...inSitemap].map((p) => byPath.get(p));
  // A 200 file such as a PDF résumé is a valid sitemap entry (search engines index PDFs) unless an
  // X-Robots-Tag keeps it out.
  const sitemapOk = (p) =>
    p.kind === "indexable" ||
    (p.kind === "asset" && !/noindex/i.test(p.xRobots ?? ""));
  check(
    "sitemap-clean",
    3,
    "Every sitemap URL returns 200, is indexable and self-canonical",
    sitemapPages,
    (p) =>
      sitemapOk(p)
        ? null
        : `${p.kind} (status ${p.status}${p.location ? ` -> ${p.location}` : ""})`,
  );
  check(
    "sitemap-complete",
    3,
    "Every indexable page is in a sitemap",
    indexable,
    (p) => {
      const bp = basePath(p.path);
      if (inSitemap.has(p.path) || cfg.notInSitemap[bp]) return null;
      return "indexable but missing from every sitemap";
    },
  );
  check(
    "sitemap-alternates",
    2,
    "Sitemap entries declare hreflang alternates matching the page",
    sitemapEntries.filter((e) => byPath.get(e.path)?.kind === "indexable"),
    (e) => {
      const page = byPath.get(e.path);
      // A set naming only the page itself carries no language choice, so it equals no set at all.
      const meaningful = (alt) =>
        Object.keys(alt).filter((l) => l !== "x-default").length > 1 ? alt : {};
      const pageAlt = meaningful(
        Object.fromEntries(
          Object.entries(page.seo.alternates).map(([l, h]) => [l, toPath(h)]),
        ),
      );
      e = { ...e, alternates: meaningful(e.alternates) };
      const diff = Object.keys({ ...pageAlt, ...e.alternates }).filter(
        (l) => pageAlt[l] !== e.alternates[l],
      );
      return diff.length
        ? `sitemap vs page alternates differ for ${diff.join(", ")}`
        : null;
    },
  );
  check(
    "canonical-elsewhere",
    1,
    "Pages canonicalized elsewhere point where config says",
    pages.filter((p) => p.kind === "canonicalized"),
    (p) => {
      const want = canonicalTarget(basePath(p.path));
      const got = toPath(p.seo.canonicals[0]);
      if (!want)
        return `canonical -> ${got} (not declared in config.canonicalElsewhere)`;
      return got === withLocale(want, p.locale) || got === want
        ? null
        : `canonical -> ${got}, expected ${want}`;
    },
  );

  // Link graph (every crawled HTML page, indexable or not: visitors click links on noindex pages too)
  const htmlPages = pages.filter((p) => p.seo);
  const linkTargets = (p, kinds) =>
    p.seo.links
      .map((l) => byPath.get(l))
      .filter((t) => t && kinds.includes(t.kind))
      .map(
        (t) =>
          `${t.path} (${t.status}${t.location ? ` -> ${t.location}` : ""})`,
      );
  check(
    "broken-links",
    3,
    "No internal link points to a 404, 410, 5xx or unreachable URL",
    htmlPages,
    (p) => {
      const bad = linkTargets(p, ["gone", "error"]);
      return bad.length
        ? `${bad.length} broken: ${bad.slice(0, 3).join(", ")}`
        : null;
    },
  );
  check(
    "link-redirect",
    1,
    "Internal links point at the final URL, not a redirect",
    htmlPages,
    (p) => {
      const bad = linkTargets(p, ["redirect"]);
      return bad.length
        ? `${bad.length} via redirect: ${bad.slice(0, 3).join(", ")}`
        : null;
    },
  );
  // Server HTML only: links a client component mounts after hydration (e.g. a portal or shadow-DOM
  // menu) are invisible to crawlers that do not run JavaScript, so they do not count.
  check(
    "orphan",
    2,
    "Every indexable page is linked from the server HTML of another crawled page",
    indexable,
    (p) =>
      inbound.get(p.path)?.size
        ? null
        : "no <a href> in any server-rendered page points here (JS-only links do not count)",
  );

  // Page level (indexable pages)
  check("lang", 1, "<html lang> matches the URL locale", indexable, (p) =>
    p.seo.lang === p.locale ? null : `lang=${p.seo.lang}`,
  );
  check("title", 3, "Exactly one non-empty <title>", indexable, (p) =>
    p.seo.title && p.seo.titleCount === 1
      ? null
      : `titles=${p.seo.titleCount} "${p.seo.title}"`,
  );
  check(
    "title-length",
    1,
    "Title within the locale length limit and not just the brand",
    indexable,
    (p) => {
      if (BRAND_ONLY.test(p.seo.title)) return "brand-only title";
      const { max } = cfg.title[p.locale];
      return p.seo.title.length > max
        ? `${p.seo.title.length} chars (max ${max})`
        : null;
    },
  );
  check(
    "title-unique",
    2,
    "Title unique within its locale",
    indexable,
    dupes((p) => p.seo.title),
  );
  check(
    "description",
    3,
    "Exactly one non-empty meta description",
    indexable,
    (p) =>
      p.seo.descriptions.length === 1 && p.seo.descriptions[0].trim()
        ? null
        : `descriptions=${p.seo.descriptions.length}`,
  );
  check(
    "description-length",
    1,
    "Description within the locale length range",
    indexable,
    (p) => {
      const n = (p.seo.descriptions[0] ?? "").length;
      const { min, max } = cfg.description[p.locale];
      return n >= min && n <= max ? null : `${n} chars (want ${min}-${max})`;
    },
  );
  check(
    "description-unique",
    2,
    "Description unique within its locale",
    indexable,
    dupes((p) => p.seo.descriptions[0]),
  );
  const localizedPages = indexable.filter(
    (p) => p.locale !== cfg.defaultLocale,
  );
  // Title alone may legitimately match (product names such as "eSIM" or "Apple Pay"); an identical
  // description means the snippet was never translated.
  check(
    "localized-head",
    2,
    "Non-default locale description differs from the default locale",
    localizedPages,
    (p) => {
      const en = byPath.get(basePath(p.path));
      if (!en?.seo) return null;
      return en.seo.descriptions[0] === p.seo.descriptions[0]
        ? `same description as ${en.path}`
        : null;
    },
  );
  check(
    "canonical",
    3,
    "One absolute, self-referencing canonical on the site origin",
    indexable,
    (p) => {
      const c = p.seo.canonicals;
      if (c.length !== 1) return `canonicals=${c.length}`;
      if (!c[0].startsWith(siteOrigin))
        return `not absolute on ${siteOrigin}: ${c[0]}`;
      return null;
    },
  );
  check(
    "hreflang",
    2,
    "hreflang covers self, every locale and x-default, and is reciprocal",
    indexable,
    (p) => {
      const alt = p.seo.alternates;
      const langs = Object.keys(alt).filter((l) => l !== "x-default");
      const otherLocaleExists = cfg.locales.some(
        (l) =>
          l !== p.locale &&
          byPath.get(withLocale(basePath(p.path), l))?.kind === "indexable",
      );
      // A page with no other-language version needs no hreflang (e.g. the English-only /docs).
      if (!langs.length) return otherLocaleExists ? "no hreflang" : null;
      if (toPath(alt[p.locale] ?? "") !== p.path)
        return `no self entry for ${p.locale}`;
      const expected = cfg.locales.filter(
        (l) =>
          l === p.locale ||
          byPath.get(withLocale(basePath(p.path), l))?.kind === "indexable",
      );
      const missing = expected.filter((l) => !alt[l]);
      if (missing.length) return `missing ${missing.join(", ")}`;
      if (langs.length > 1 && !alt["x-default"]) return "missing x-default";
      for (const l of langs) {
        const other = byPath.get(toPath(alt[l]));
        if (!other?.seo) return `alternate ${l} not crawlable`;
        if (toPath(other.seo.alternates[p.locale] ?? "") !== p.path)
          return `${other.path} does not link back`;
      }
      return null;
    },
  );
  check("h1", 2, "Exactly one <h1>", indexable, (p) =>
    p.seo.h1.length === 1 ? null : `h1 count ${p.seo.h1.length}`,
  );
  check(
    "social",
    1,
    "og:title, og:description, og:image, og:url and twitter:card present",
    indexable,
    (p) => {
      const missing = Object.entries(p.seo.og)
        .filter(([, v]) => !v)
        .map(([k]) => k);
      return missing.length ? `missing ${missing.join(", ")}` : null;
    },
  );
  check(
    "link-text",
    1,
    'No link uses generic text such as "Learn more" without context',
    indexable,
    (p) =>
      p.seo.genericLinks.length
        ? p.seo.genericLinks.slice(0, 3).join("; ")
        : null,
  );
  check(
    "img-alt",
    1,
    "Every <img> has an alt attribute (empty for decorative)",
    indexable,
    (p) =>
      p.seo.imgsWithoutAlt.length
        ? `${p.seo.imgsWithoutAlt.length} without alt: ${p.seo.imgsWithoutAlt.slice(0, 2).join(", ")}`
        : null,
  );
  check("json-ld-valid", 1, "Every JSON-LD block parses", indexable, (p) => {
    const bad = p.seo.jsonLd.filter((j) => !j.ok);
    return bad.length ? bad[0].error : null;
  });
  const homes = cfg.locales
    .map((l) => byPath.get(withLocale("/", l)))
    .filter((p) => p?.seo);
  check(
    "json-ld-home",
    2,
    `Home page declares ${cfg.homeJsonLd.join(" and ")} structured data`,
    homes,
    (p) => {
      const types = p.seo.jsonLd.flatMap((j) => j.types ?? []);
      const missing = cfg.homeJsonLd.filter((t) => !types.includes(t));
      return missing.length ? `missing ${missing.join(", ")}` : null;
    },
  );

  const categories = lighthouseCategories(
    args.release ? "all" : args.lighthouse,
  );
  // Every locale, not only the sitemap <loc> (en): translated copy changes layout, contrast and weight.
  const lighthousePaths = args.release
    ? release.pages
        .map(({ path }) => path)
        .filter(
          (path) =>
            inSitemap.has(path) && byPath.get(path)?.kind === "indexable",
        )
    : [...inSitemap].sort().filter((p) => byPath.get(p)?.kind === "indexable");
  // Performance varies run to run, so it defaults to the median of 3; the other categories are stable.
  const runs = Number(
    args.runs ?? (categories.includes("performance") ? 3 : 1),
  );
  if (!Number.isSafeInteger(runs) || runs < 1)
    throw new Error("--runs must be a positive integer");
  const answers = await checkReadiness(release, BASE, get, byPath);
  await aeoChecks(check, { robots, byPath, indexable, answers });
  const lighthouseScores = categories.length
    ? await lighthouseRun(categories, lighthousePaths, runs)
    : null;
  if (lighthouseScores?.["agentic-browsing"]) {
    const agentic = lighthouseScores["agentic-browsing"];
    const min = release.minimum["agentic-browsing"];
    check(
      "lighthouse-agentic",
      2,
      `Lighthouse agentic browsing scores at least ${min}`,
      Object.keys(agentic),
      (p) =>
        agentic[p].score >= min
          ? null
          : `${agentic[p].score} (${agentic[p].failed.join(", ")})`,
      "aeo",
    );
  }
  if (lighthouseScores?.seo) {
    const seo = lighthouseScores.seo;
    check(
      "lighthouse-seo",
      3,
      "Lighthouse SEO category scores 100",
      Object.keys(seo),
      (p) =>
        seo[p].score === 100
          ? null
          : `${seo[p].score} (${seo[p].failed.join(", ")})`,
    );
  }

  const releaseChecks = {
    generatedAt: new Date().toISOString(),
    answers,
    budgets: args.release ? lighthouseBudgets(release, lighthouseScores) : [],
  };
  report(results, pages, lighthouseScores, {
    truncated: crawled.truncated,
    runs,
    releaseChecks,
  });
}

/** AEO / GEO checks, scored apart from SEO. Crawlers and answer engines need the site reachable,
 * described for agents (llms.txt, ARD, feed), typed in structured data, and answering its own questions. */
async function aeoChecks(check, { robots, byPath, indexable, answers }) {
  check(
    "ai-crawlers",
    3,
    "robots.txt lets every answer-engine crawler fetch the site",
    cfg.aiBots,
    (bot) => aiCrawlerProblem(robots.body, BASE, bot),
    "aeo",
  );
  const files = [
    [
      "llms-txt",
      2,
      "llms.txt is plain text with an H1 and absolute links",
      "/llms.txt",
      llmsTxtProblem,
    ],
    [
      "ard",
      1,
      "Agent resource discovery manifest lists entries",
      "/.well-known/ard.json",
      ardProblem,
    ],
    ["feed", 1, "RSS feed is served", "/feed.xml", feedProblem],
  ];
  for (const [id, weight, label, path, problem] of files) {
    const res = await get(path);
    check(id, weight, label, [path], () => problem(res), "aeo");
  }
  const routes = Object.entries(cfg.routeJsonLd).flatMap(([route, needs]) =>
    cfg.locales
      .map((l) => ({ path: withLocale(route, l), needs }))
      .filter(({ path }) => byPath.get(path)?.kind === "indexable"),
  );
  check(
    "route-schema",
    2,
    "Each key route declares its schema.org types",
    routes,
    ({ path, needs }) => {
      const types = deepTypes(byPath.get(path).seo.ldNodes);
      const missing = needs.filter((t) => !types.has(t));
      return missing.length ? `missing ${missing.join(", ")}` : null;
    },
    "aeo",
  );
  const posts = indexable.filter((p) =>
    new RegExp(`^${cfg.postPrefix}[^/]+$`).test(basePath(p.path)),
  );
  check(
    "post-schema",
    2,
    "Posts declare BlogPosting with date and author, and show the date",
    posts,
    (p) => postProblem(p.seo),
    "aeo",
  );
  check(
    "main-landmark",
    2,
    "Every indexable page has exactly one <main>",
    indexable,
    (p) =>
      p.seo.mainCount === 1 ? null : `${p.seo.mainCount} <main> elements`,
    "aeo",
  );
  check(
    "answer-coverage",
    3,
    "Each release.json page states its answer in server HTML",
    answers,
    (a) =>
      a.issue ?? (a.missing.length ? `missing ${a.missing.join(", ")}` : null),
    "aeo",
  );
  const probes = answers.flatMap((a) =>
    a.crawlers.map((c) => ({ path: `${a.path} as ${c.bot}`, issue: c.issue })),
  );
  check(
    "crawler-probes",
    3,
    "Search crawlers get indexable HTML with snippets allowed",
    probes,
    (c) => c.issue,
    "aeo",
  );
}

const LIGHTHOUSE_CATEGORIES = [
  "seo",
  "performance",
  "accessibility",
  "best-practices",
  "agentic-browsing",
];

/** `--lighthouse` -> seo; `--lighthouse all` -> every category; `--lighthouse seo,performance` -> those. */
function lighthouseCategories(flag) {
  if (!flag) return [];
  if (flag === true) return ["seo"];
  const list =
    flag === "all"
      ? LIGHTHOUSE_CATEGORIES
      : flag.split(",").map((c) => c.trim());
  const unknown = list.filter((c) => !LIGHTHOUSE_CATEGORIES.includes(c));
  if (unknown.length)
    throw new Error(
      `unknown Lighthouse category: ${unknown.join(", ")} (use ${LIGHTHOUSE_CATEGORIES.join(", ")} or all)`,
    );
  return list;
}

/** Score and failing audits of one category in one Lighthouse result. `failed` names each weighted audit
 * below a perfect score, with its measured value when Lighthouse gives one. */
function summarizeCategory(lhr, id) {
  const category = lhr.categories[id];
  const failed = category.auditRefs
    .filter(
      (ref) =>
        ref.weight > 0 &&
        lhr.audits[ref.id]?.score !== null &&
        lhr.audits[ref.id]?.score < 1,
    )
    .map((ref) =>
      lhr.audits[ref.id].displayValue
        ? `${ref.id} ${lhr.audits[ref.id].displayValue}`
        : ref.id,
    );
  // A null category score means Lighthouse could not compute it (e.g. a runtime error); record it as 0.
  const score = category.score === null ? 0 : Math.round(category.score * 100);
  return {
    score,
    failed: lhr.runtimeError
      ? [`runtime error: ${lhr.runtimeError.code}`, ...failed]
      : failed,
    error: Boolean(lhr.runtimeError || category.score === null),
  };
}

/** `runs` Lighthouse runs per page, each covering every requested category. Returns
 * { category: { path: { score, failed, min, max } } }: score and failed come from the median run of that
 * category (the lower middle for an even count), min and max show the spread across runs. */
async function lighthouseRun(categories, paths, runs) {
  const { default: lighthouse } = await import("lighthouse");
  const chromeLauncher = await import("chrome-launcher");
  const chrome = await chromeLauncher.launch({
    chromeFlags: ["--headless=new", "--no-sandbox"],
  });
  const scores = Object.fromEntries(categories.map((c) => [c, {}]));
  // --desktop swaps the default mobile emulation; --html writes every run's full report to out/lighthouse/.
  const config = args.desktop
    ? (await import("lighthouse/core/config/desktop-config.js")).default
    : undefined;
  const htmlDir = join(OUT, "lighthouse");
  if (args.html) mkdirSync(htmlDir, { recursive: true });
  try {
    for (const path of paths) {
      const samples = [];
      for (let r = 0; r < runs; r++) {
        const output = args.html ? ["json", "html"] : "json";
        const { lhr, report } = await lighthouse(
          BASE + path,
          {
            port: chrome.port,
            onlyCategories: categories,
            output,
            logLevel: "error",
          },
          config,
        );
        if (args.html)
          writeFileSync(
            join(
              htmlDir,
              `${path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}-${r + 1}.html`,
            ),
            report[1],
          );
        samples.push(
          Object.fromEntries(
            categories.map((id) => [id, summarizeCategory(lhr, id)]),
          ),
        );
      }
      for (const id of categories) {
        const sorted = samples
          .map((s) => s[id])
          .sort((a, b) => a.score - b.score);
        const median = sorted[Math.floor((sorted.length - 1) / 2)];
        const errors = sorted.filter((sample) => sample.error).length;
        scores[id][path] = {
          ...median,
          min: sorted[0].score,
          max: sorted.at(-1).score,
          errors,
        };
      }
      process.stderr.write(
        `lighthouse ${path} ${categories.map((c) => `${c}=${scores[c][path].score}`).join(" ")}\n`,
      );
    }
  } finally {
    await chrome.kill();
  }
  return scores;
}

/** Report section for the non-SEO Lighthouse categories: they are reported, never folded into the SEO score. */
function lighthouseSection(scores, runs) {
  const categories = Object.keys(scores).filter((c) => c !== "seo");
  if (!categories.length) return [];
  const paths = Object.keys(scores[categories[0]]);
  const avg = (c) =>
    Math.round(
      paths.reduce((s, p) => s + scores[c][p].score, 0) / (paths.length || 1),
    );
  // "71 (64–75)": median with the run-to-run range, shown only when the runs disagreed.
  const cell = ({ score, min, max }) =>
    min === max ? `${score}` : `${score} (${min}–${max})`;
  const lines = [
    "",
    "## Lighthouse (separate from the SEO score)",
    "",
    runs > 1
      ? `Median of ${runs} runs per page; the range in brackets shows how far single runs strayed.`
      : "Single run per page.",
    "",
    `| Page | ${categories.join(" | ")} |`,
    `|---|${categories.map(() => "---").join("|")}|`,
    `| **average** | ${categories.map((c) => `**${avg(c)}**`).join(" | ")} |`,
    ...paths.map(
      (p) =>
        `| ${p} | ${categories.map((c) => cell(scores[c][p])).join(" | ")} |`,
    ),
  ];
  for (const c of categories) {
    const counts = new Map();
    for (const p of paths)
      for (const f of scores[c][p].failed) {
        const id = f.split(" ")[0];
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    if (!counts.size) continue;
    lines.push("", `### ${c} — failing audits (pages affected)`);
    lines.push(
      ...[...counts]
        .sort((a, b) => b[1] - a[1])
        .map(([id, n]) => `- ${id}: ${n}/${paths.length}`),
    );
  }
  return lines;
}

/** Σ weight × (passed ÷ applicable) ÷ Σ weight, over checks that applied to at least one subject. */
function scoreOf(results) {
  const scored = results.filter((r) => r.applicable > 0);
  const total = scored.reduce((s, r) => s + r.weight, 0);
  return total
    ? Math.round(
        (1000 *
          scored.reduce(
            (s, r) => s + (r.weight * r.passed) / r.applicable,
            0,
          )) /
          total,
      ) / 10
    : 100;
}

const checkTable = (rows) => [
  "| Check | Weight | Passed | |",
  "|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${r.label} | ${r.weight} | ${r.passed}/${r.applicable} | ${r.applicable === 0 ? "n/a" : r.failures.length ? "FAIL" : "ok"} |`,
  ),
];

function report(
  results,
  pages,
  lighthouseScores,
  { truncated, runs, releaseChecks },
) {
  const seoResults = results.filter((r) => r.group === "seo");
  const aeoResults = results.filter((r) => r.group === "aeo");
  const score = scoreOf(seoResults);
  const aeoScore = scoreOf(aeoResults);
  const kinds = pages.reduce(
    (m, p) => ({ ...m, [p.kind]: (m[p.kind] ?? 0) + 1 }),
    {},
  );
  const lines = [
    `# Site audit — ${BASE}`,
    "",
    `**SEO score: ${score} / 100**  ·  **AEO/GEO score: ${aeoScore} / 100**  ·  crawled ${pages.length} URLs: ${Object.entries(
      kinds,
    )
      .map(([k, n]) => `${n} ${k}`)
      .join(", ")}`,
    ...(truncated
      ? [
          "",
          `**Crawl stopped at --max-pages ${args["max-pages"] ?? 2000}: link checks cover only the pages reached.**`,
        ]
      : []),
    "",
    "## SEO",
    "",
    ...checkTable(seoResults),
    "",
    "## AEO / GEO",
    "",
    ...checkTable(aeoResults),
  ];
  for (const r of results.filter((x) => x.failures.length)) {
    lines.push(
      "",
      `## ${r.id} — ${r.failures.length} failing`,
      ...r.failures.slice(0, 25).map((f) => `- ${f}`),
    );
    if (r.failures.length > 25)
      lines.push(`- … ${r.failures.length - 25} more in report.json`);
  }
  if (lighthouseScores)
    lines.push(...lighthouseSection(lighthouseScores, runs));
  lines.push(...readinessSection(releaseChecks));
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "report.md"), `${lines.join("\n")}\n`);
  writeFileSync(
    join(OUT, "report.json"),
    JSON.stringify(
      {
        base: BASE,
        score,
        aeoScore,
        results,
        pages,
        lighthouse: lighthouseScores,
        releaseChecks,
      },
      null,
      1,
    ),
  );
  process.stdout.write(
    `${lines.join("\n")}\n\nReport: ${join(OUT, "report.md")}\n`,
  );
  if (args.min !== undefined && score < Number(args.min)) process.exitCode = 1;
  if (args["min-aeo"] !== undefined && aeoScore < Number(args["min-aeo"]))
    process.exitCode = 1;
  if (
    args.release &&
    (truncated ||
      releaseChecks.budgets.some((entry) => !entry.passed) ||
      releaseChecks.answers.some(
        ({ issue, missing, crawlers }) =>
          issue || missing.length || crawlers.some((entry) => entry.issue),
      ))
  )
    process.exitCode = 1;
}

await main();
