import robotsParser from "robots-parser";

/**
 * AEO / GEO checks: whether answer engines and AI crawlers can reach, attribute and quote the site.
 * Each function returns a problem string, or null when the subject passes, so audit.mjs can score them
 * with the same `check()` as the SEO checks, in their own group.
 */

/** Crawlers that feed answer engines; robots.txt must let each fetch the site root. */
export function aiCrawlerProblem(robotsBody, base, bot) {
  const policy = robotsParser(`${base}/robots.txt`, robotsBody);
  return policy.isAllowed(`${base}/`, bot) === false
    ? "disallowed by robots.txt"
    : null;
}

/** llms.txt: plain text with an H1 and at least one absolute link (llmstxt.org). */
export function llmsTxtProblem(res) {
  if (res.status !== 200) return `HTTP ${res.status}`;
  if (res.html || /^\s*</.test(res.body)) return "served as HTML";
  if (!/^# /m.test(res.body)) return "no H1";
  if (!/\]\(https?:/.test(res.body)) return "no absolute links";
  return null;
}

/** Agent resource discovery manifest with at least one entry. */
export function ardProblem(res) {
  if (res.status !== 200) return `HTTP ${res.status}`;
  try {
    const entries = JSON.parse(res.body).entries?.length ?? 0;
    return entries > 0 ? null : "no entries";
  } catch {
    return "not JSON";
  }
}

/** RSS feed: lets answer engines and readers find new posts without a crawl. */
export function feedProblem(res) {
  if (res.status !== 200) return `HTTP ${res.status}`;
  return /<rss[\s>]/.test(res.body) ? null : "no <rss> element";
}

/** Every schema.org type a page declares, nested nodes and @graph included. */
export function deepTypes(blocks) {
  const types = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (node && typeof node === "object") {
      if (node["@type"]) [].concat(node["@type"]).forEach((t) => types.add(t));
      Object.values(node).forEach(walk);
    }
  };
  blocks.forEach(walk);
  return types;
}

/** A post must say what it is, when it was published and who wrote it, in data and on the page. */
export function postProblem(seo) {
  const posting = seo.ldNodes.find((n) =>
    [].concat(n["@type"]).includes("BlogPosting"),
  );
  if (!posting) return "no BlogPosting JSON-LD";
  const missing = [];
  if (!posting.datePublished) missing.push("datePublished");
  if (![].concat(posting.author ?? []).some((a) => a["@type"] === "Person"))
    missing.push("author Person");
  if (!seo.timeDatetime) missing.push("visible <time datetime>");
  return missing.length ? `missing ${missing.join(", ")}` : null;
}
